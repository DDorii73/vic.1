// 검색 및 필터 기능
const searchInput = document.getElementById('searchInput');
const filterButtons = document.querySelectorAll('.filter-btn');
const recipesGrid = document.getElementById('recipesGrid');
const resultsContainer = document.getElementById('results');

let currentFilter = 'all';
let currentSearch = '';
let debounceTimer = null;
let isLoading = false;
let allRecipes = []; // 모든 레시피 데이터 저장
let csvData = null; // CSV 파일 데이터 저장
let useCsvData = false; // CSV 데이터 사용 여부

// 디바운싱 함수
function debounce(func, delay) {
    return function(...args) {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => func.apply(this, args), delay);
    };
}

// 레시피 상세 정보 가져오기
async function getRecipeDetails(mealId) {
    try {
        const response = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`);
        const data = await response.json();
        return data.meals && data.meals[0] ? data.meals[0] : null;
    } catch (error) {
        console.error('레시피 상세 정보 가져오기 오류:', error);
        return null;
    }
}

// CSV 파일 파싱 함수 (쉼표와 따옴표 처리)
function parseCSV(text) {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length === 0) return [];

    // 첫 번째 줄을 헤더로 사용
    const headers = lines[0].split(',').map(h => h.trim());
    const data = [];

    // CSV 파싱 함수 (쉼표 안의 쉼표 처리)
    function parseCSVLine(line) {
        const result = [];
        let current = '';
        let inQuotes = false;
        
        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            
            if (char === '"') {
                inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
                result.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        result.push(current.trim());
        return result;
    }

    for (let i = 1; i < lines.length; i++) {
        const values = parseCSVLine(lines[i]);
        const row = {};
        headers.forEach((header, index) => {
            row[header] = values[index] || '';
        });
        data.push(row);
    }

    return data;
}

// CSV 데이터를 레시피 형식으로 변환
function convertCsvToRecipes(csvData, query = '') {
    if (!csvData || csvData.length === 0) return [];

    // 검색어 필터링 (재료 검색 최우선, 모든 재료가 포함되어야 함)
    let filtered = csvData;
    if (query && query.trim().length > 0) {
        const searchLower = query.trim();
        // 쉼표(,)로만 구분하여 여러 재료 검색 가능
        const searchTerms = searchLower
            .split(',')  // 쉼표로만 구분
            .map(term => term.trim())
            .filter(term => term.length > 0); // 빈 문자열 제거
        
        filtered = csvData.filter(row => {
            // 재료 필드 추출 (가장 중요!)
            const ingredients = row.CKG_MTRL_CN || row.ingredients || row.Ingredients || row.ingredient || row.Ingredient || '';
            
            if (!ingredients) {
                return false; // 재료 정보가 없으면 제외
            }
            
            const ingredientsLower = ingredients.toLowerCase();
            
            // 재료를 배열로 변환하여 개별 검색
            let ingredientsList = [];
            if (ingredients) {
                if (ingredients.includes('|')) {
                    ingredientsList = ingredients.split('|').map(i => i.trim()).filter(i => i);
                } else if (ingredients.includes(',')) {
                    ingredientsList = ingredients.split(',').map(i => i.trim()).filter(i => i);
                } else {
                    ingredientsList = [ingredients.trim()];
                }
            }
            
            // 재료명에서 양과 단위 제거하는 함수
            function extractIngredientName(ingredientStr) {
                if (!ingredientStr) return '';
                // 숫자, 단위 제거
                let cleaned = ingredientStr
                    .replace(/\d+[\.\/\+\-]?\d*\s*(g|kg|ml|L|개|마리|잔|컵|T|t|스푼|큰술|작은술|줌|봉지|포기|쪽|장|개입|봉|팩|박스|병|캔|포|C|c|cl|ml|L|ml|g|kg|마리|개|잔|컵|T|t|스푼|큰술|작은술|줌|봉지|포기|쪽|장|개입|봉|팩|박스|병|캔|포)/gi, '')
                    .replace(/\[.*?\]/g, '') // [주석] 제거
                    .replace(/\(.*?\)/g, '') // (주석) 제거
                    .replace(/\s+/g, ' ') // 여러 공백을 하나로
                    .trim();
                return cleaned;
            }
            
            // 모든 검색어가 재료에 포함되어야 함 (AND 조건)
            let allTermsFound = true;
            
            for (const term of searchTerms) {
                const termLower = term.toLowerCase();
                let found = false;
                
                // 1. 재료 목록에서 검색 (양/단위 제거 후)
                for (const ing of ingredientsList) {
                    const cleanIng = extractIngredientName(ing).toLowerCase();
                    if (cleanIng.includes(termLower) || ing.toLowerCase().includes(termLower)) {
                        found = true;
                        break;
                    }
                }
                
                // 2. 전체 재료 문자열에서도 검색
                if (!found && ingredientsLower.includes(termLower)) {
                    found = true;
                }
                
                // 하나라도 매치되지 않으면 false
                if (!found) {
                    allTermsFound = false;
                    break;
                }
            }
            
            // 모든 재료가 포함된 경우만 반환
            if (allTermsFound) {
                return true;
            }
            
            // 재료에서 매치되지 않으면 레시피 이름에서도 검색 (참치 → 참치김치찌개, 참치마요김밥)
            const recipeName = (row.RCP_TTL || row.CKG_NM || row.name || row.Name || row.title || row.Title || '').toLowerCase();
            
            // 레시피 이름에서 모든 검색어가 포함되어야 함
            const allTermsInName = searchTerms.every(term => recipeName.includes(term.toLowerCase()));
            
            if (allTermsInName) {
                return true;
            }
            
            // 재료와 이름 모두에서 매치되지 않으면 제외
            return false;
        });
    }

    // CSV 데이터를 레시피 형식으로 변환
    return filtered.map((row, index) => {
        // TB_RECIPE_SEARCH CSV 형식에 맞게 매핑
        const recipeId = row.RCP_SNO || row.id || row.ID || `csv-${index}`;
        const recipeName = row.RCP_TTL || row.CKG_NM || row.name || row.Name || row.title || row.Title || row.recipe || row.Recipe || '레시피 이름 없음';
        const ingredients = row.CKG_MTRL_CN || row.ingredients || row.Ingredients || row.ingredient || row.Ingredient || '';
        const description = row.CKG_IPDC || row.instructions || row.Instructions || row.description || row.Description || '';
        
        // 재료를 배열로 변환 (파이프(|) 또는 쉼표로 구분)
        let ingredientsList = [];
        if (ingredients) {
            // 파이프로 구분된 경우
            if (ingredients.includes('|')) {
                ingredientsList = ingredients.split('|').map(i => i.trim()).filter(i => i);
            } else {
                // 쉼표로 구분된 경우
                ingredientsList = ingredients.split(',').map(i => i.trim()).filter(i => i);
            }
        }

        return {
            idMeal: recipeId,
            strMeal: recipeName,
            strMealThumb: row.RCP_IMG_URL || row.image || row.Image || row.img || row.Img || row.photo || row.Photo || '',
            strCategory: row.CKG_KND_ACTO_NM || row.category || row.Category || row.type || row.Type || '',
            strArea: row.CKG_STA_ACTO_NM || row.area || row.Area || row.cuisine || row.Cuisine || row.country || row.Country || '',
            strInstructions: description,
            ingredients: ingredients,
            ingredientsList: ingredientsList,
            diet: row.diet || row.Diet || row.diet_type || row.Diet_Type || '',
            // 추가 정보
            cookingMethod: row.CKG_MTH_ACTO_NM || '',
            servingSize: row.CKG_INBUN_NM || '',
            cookingTime: row.CKG_TIME_NM || ''
        };
    });
}

// 레시피 API 검색 함수
async function searchRecipes(query) {
    if (!query || query.trim().length === 0) {
        resultsContainer.innerHTML = '';
        return;
    }

    if (isLoading) return;
    
    isLoading = true;
    showLoadingState();

    try {
        // CSV 데이터가 있으면 CSV에서 검색
        if (useCsvData && csvData) {
            const recipes = convertCsvToRecipes(csvData, query);
            if (recipes.length > 0) {
                allRecipes = recipes;
                displayRecipes(recipes);
            } else {
                allRecipes = [];
                showEmptyState();
            }
        } else {
            // TheMealDB API 사용 (무료, API 키 불필요)
            const response = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`);
            const data = await response.json();
            
            if (data.meals && data.meals.length > 0) {
                // 레시피 상세 정보 가져오기 (재료 정보 확인용)
                const recipesWithDetails = await Promise.all(
                    data.meals.map(async (meal) => {
                        const details = await getRecipeDetails(meal.idMeal);
                        return details || meal; // 상세 정보가 없으면 기본 정보 사용
                    })
                );
                
                allRecipes = recipesWithDetails; // 레시피 데이터 저장
                displayRecipes(recipesWithDetails);
            } else {
                allRecipes = [];
                showEmptyState();
            }
        }
    } catch (error) {
        console.error('레시피 검색 오류:', error);
        showErrorState();
    } finally {
        isLoading = false;
    }
}

// 레시피가 선택한 식단과 일치하는지 확인하는 함수
function matchesDietFilter(meal, filter) {
    if (filter === 'all') {
        return true;
    }

    // CSV에서 diet 컬럼이 있으면 그것을 우선 사용
    if (meal.diet) {
        const dietLower = meal.diet.toLowerCase();
        if (filter === 'vegan' && (dietLower.includes('vegan') || dietLower === 'vegan')) {
            return true;
        }
        if (filter === 'flexitarian' && (dietLower.includes('flexitarian') || dietLower.includes('vegetarian'))) {
            return true;
        }
    }

    // 레시피 이름과 재료를 확인하여 식단 필터링
    const mealName = (meal.strMeal || '').toLowerCase();
    const ingredients = [];
    
    // CSV 데이터의 경우 ingredientsList 사용
    if (meal.ingredientsList && meal.ingredientsList.length > 0) {
        ingredients.push(...meal.ingredientsList.map(i => i.toLowerCase()));
    } else if (meal.ingredients) {
        // 문자열로 된 재료를 파싱
        const ingList = String(meal.ingredients).split(',').map(i => i.trim().toLowerCase());
        ingredients.push(...ingList);
    }
    
    // API 데이터의 경우 strIngredient1 ~ strIngredient20 사용
    for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        if (ingredient && ingredient.trim()) {
            ingredients.push(ingredient.toLowerCase());
        }
    }

    // 고기, 생선 관련 키워드
    const meatKeywords = ['chicken', 'beef', 'pork', 'lamb', 'turkey', 'duck', 'meat', 'bacon', 'sausage', 'ham', 'steak', 'ribs', '닭고기', '소고기', '돼지고기'];
    const fishKeywords = ['fish', 'salmon', 'tuna', 'shrimp', 'crab', 'lobster', 'seafood', 'anchovy', 'sardine', 'mackerel', '생선', '해산물'];
    const dairyKeywords = ['milk', 'cheese', 'butter', 'cream', 'yogurt', 'dairy', '우유', '치즈', '버터'];
    const eggKeywords = ['egg', 'eggs', '달걀', '계란'];

    const hasMeat = meatKeywords.some(keyword => 
        mealName.includes(keyword) || ingredients.some(ing => ing.includes(keyword))
    );
    const hasFish = fishKeywords.some(keyword => 
        mealName.includes(keyword) || ingredients.some(ing => ing.includes(keyword))
    );
    const hasDairy = dairyKeywords.some(keyword => 
        mealName.includes(keyword) || ingredients.some(ing => ing.includes(keyword))
    );
    const hasEgg = eggKeywords.some(keyword => 
        mealName.includes(keyword) || ingredients.some(ing => ing.includes(keyword))
    );

    if (filter === 'vegan') {
        // 완전한 채식: 고기, 생선, 달걀, 유제품 모두 없어야 함
        return !hasMeat && !hasFish && !hasEgg && !hasDairy;
    } else if (filter === 'flexitarian') {
        // 유연한 채식: 고기와 생선은 없지만 달걀과 유제품은 허용
        return !hasMeat && !hasFish;
    }

    return true;
}

// 레시피 표시 함수
function displayRecipes(meals) {
    resultsContainer.innerHTML = '';
    resultsContainer.classList.remove('empty');

    // 필터링된 레시피만 표시
    const filteredMeals = meals.filter(meal => matchesDietFilter(meal, currentFilter));

    if (filteredMeals.length === 0) {
        showEmptyState();
        return;
    }

    // 최대 50개까지만 표시 (너무 많은 결과 방지)
    const displayLimit = 50;
    const mealsToDisplay = filteredMeals.slice(0, displayLimit);
    
    mealsToDisplay.forEach(meal => {
        const card = document.createElement('div');
        card.className = 'result-card';
        card.setAttribute('data-meal-id', meal.idMeal);
        
        const title = meal.strMeal || '레시피 이름 없음';
        const category = meal.strCategory || '';
        const area = meal.strArea || '';
        const imageUrl = meal.strMealThumb || '';
        
        // 이미지가 있으면 썸네일 표시
        const imageHtml = imageUrl ? `
            <img src="${imageUrl}" alt="${title}" class="result-image" onerror="this.style.display='none';">
        ` : '';
        
        card.innerHTML = `
            ${imageHtml}
            <div class="result-content">
                <h3 class="result-title">${title}</h3>
                <div class="result-meta">
                    <div class="result-tags">
                        ${category ? `<span class="result-tag">${category}</span>` : ''}
                        ${area ? `<span class="result-tag">${area}</span>` : ''}
                        ${meal.cookingTime ? `<span class="result-tag">${meal.cookingTime}</span>` : ''}
                        ${meal.servingSize ? `<span class="result-tag">${meal.servingSize}</span>` : ''}
                    </div>
                </div>
            </div>
        `;
        
        // 카드 클릭 이벤트 추가
        card.addEventListener('click', () => {
            showRecipeDetail(meal);
        });
        
        resultsContainer.appendChild(card);
    });
    
    // 결과가 많으면 메시지 표시
    if (filteredMeals.length > displayLimit) {
        const moreInfo = document.createElement('div');
        moreInfo.className = 'result-more-info';
        moreInfo.style.cssText = 'grid-column: 1 / -1; text-align: center; padding: 20px; color: white; font-size: 0.9rem;';
        moreInfo.textContent = `총 ${filteredMeals.length}개의 결과 중 ${displayLimit}개만 표시됩니다. 더 정확한 검색어를 입력해주세요.`;
        resultsContainer.appendChild(moreInfo);
    }
}

// 필터 적용 함수
function applyFilter() {
    if (allRecipes.length > 0) {
        displayRecipes(allRecipes);
    }
}

// 로딩 상태 표시
function showLoadingState() {
    resultsContainer.innerHTML = '';
    resultsContainer.classList.add('empty', 'loading');
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'empty-state';
    loadingDiv.innerHTML = `
        <div class="loading-spinner"></div>
        <h2>검색 중...</h2>
        <p>레시피를 찾고 있습니다.</p>
    `;
    resultsContainer.appendChild(loadingDiv);
}

// 빈 상태 표시
function showEmptyState() {
    resultsContainer.innerHTML = '';
    resultsContainer.classList.add('empty');
    resultsContainer.classList.remove('loading');
    const emptyDiv = document.createElement('div');
    emptyDiv.className = 'empty-state';
    emptyDiv.innerHTML = `
        <h2>검색 결과가 없습니다</h2>
        <p>다른 검색어로 시도해보세요.</p>
    `;
    resultsContainer.appendChild(emptyDiv);
}

// 에러 상태 표시
function showErrorState() {
    resultsContainer.innerHTML = '';
    resultsContainer.classList.add('empty');
    resultsContainer.classList.remove('loading');
    const errorDiv = document.createElement('div');
    errorDiv.className = 'empty-state';
    errorDiv.innerHTML = `
        <h2>오류가 발생했습니다</h2>
        <p>잠시 후 다시 시도해주세요.</p>
    `;
    resultsContainer.appendChild(errorDiv);
}

// 디바운싱된 검색 함수
const debouncedSearch = debounce((query) => {
    searchRecipes(query);
}, 500);

// 필터 버튼 이벤트
filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        filterButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        currentFilter = button.getAttribute('data-filter');
        // 필터 변경 시 현재 레시피 목록에 필터 적용
        applyFilter();
    });
});

// 검색 입력 이벤트 (디바운싱 적용)
searchInput.addEventListener('input', (e) => {
    currentSearch = e.target.value.trim();
    if (currentSearch.length > 0) {
        debouncedSearch(currentSearch);
    } else {
        resultsContainer.innerHTML = '';
    }
});

// 검색 버튼 이벤트
document.querySelector('.search-button').addEventListener('click', () => {
    const query = searchInput.value.trim();
    if (query) {
        searchRecipes(query);
    }
});

// Enter 키로 검색
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        const query = searchInput.value.trim();
        if (query) {
            searchRecipes(query);
        }
    }
});

// CSV 파일 업로드 이벤트
const csvFileInput = document.getElementById('csvFile');
const fileNameDisplay = document.getElementById('fileName');

    // CSV 로드 성공 처리 함수
function handleCsvLoadSuccess(fileName) {
    // 성공 메시지 표시
    fileNameDisplay.textContent = `${fileName} (${csvData.length}개 레시피 로드됨)`;
    fileNameDisplay.style.color = '#4ade80';
    
    // 검색어가 있으면 자동으로 검색
    if (currentSearch) {
        searchRecipes(currentSearch);
    } else {
        // 검색어가 없으면 처음 20개만 표시 (파일이 크므로)
        const limitedData = csvData.slice(0, 20);
        allRecipes = convertCsvToRecipes(limitedData);
        displayRecipes(allRecipes);
    }
}

csvFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
        alert('CSV 파일만 업로드 가능합니다.');
        return;
    }

    fileNameDisplay.textContent = file.name;
    fileNameDisplay.style.display = 'inline';
    fileNameDisplay.style.color = 'white';

    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            let text = event.target.result;
            
            // 한글이 깨진 경우 EUC-KR로 재시도
            if (text.includes('�') || (text.length > 0 && !/[가-힣]/.test(text) && /[^\x00-\x7F]/.test(text))) {
                // UTF-8로 읽었는데 깨진 경우, EUC-KR로 다시 읽기 시도
                const reader2 = new FileReader();
                reader2.onload = (e2) => {
                    try {
                        text = e2.target.result;
                        csvData = parseCSV(text);
                        useCsvData = true;
                        handleCsvLoadSuccess(file.name);
                    } catch (err) {
                        // EUC-KR도 실패하면 UTF-8 결과 사용
                        csvData = parseCSV(event.target.result);
                        useCsvData = true;
                        handleCsvLoadSuccess(file.name);
                    }
                };
                reader2.onerror = () => {
                    // 읽기 실패 시 UTF-8 결과 사용
                    csvData = parseCSV(event.target.result);
                    useCsvData = true;
                    handleCsvLoadSuccess(file.name);
                };
                reader2.readAsText(file, 'EUC-KR');
                return;
            }
            
            csvData = parseCSV(text);
            useCsvData = true;
            handleCsvLoadSuccess(file.name);
        } catch (error) {
            console.error('CSV 파일 파싱 오류:', error);
            alert('CSV 파일을 읽는 중 오류가 발생했습니다: ' + error.message);
        }
    };

    reader.onerror = () => {
        alert('파일을 읽는 중 오류가 발생했습니다.');
    };

    // 먼저 UTF-8로 시도
    reader.readAsText(file, 'UTF-8');
});

// 레시피 상세 정보 표시 함수
function showRecipeDetail(meal) {
    const modal = document.getElementById('recipeModal');
    const modalBody = document.getElementById('modalBody');
    
    // 재료 목록 포맷팅
    let ingredientsHtml = '';
    if (meal.ingredientsList && meal.ingredientsList.length > 0) {
        ingredientsHtml = '<ul class="ingredients-list">';
        meal.ingredientsList.forEach(ing => {
            ingredientsHtml += `<li>${ing}</li>`;
        });
        ingredientsHtml += '</ul>';
    } else if (meal.ingredients) {
        // 재료 문자열을 파싱
        let ingredients = [];
        if (meal.ingredients.includes('|')) {
            ingredients = meal.ingredients.split('|').map(i => i.trim()).filter(i => i);
        } else if (meal.ingredients.includes(',')) {
            ingredients = meal.ingredients.split(',').map(i => i.trim()).filter(i => i);
        } else {
            ingredients = [meal.ingredients.trim()];
        }
        ingredientsHtml = '<ul class="ingredients-list">';
        ingredients.forEach(ing => {
            ingredientsHtml += `<li>${ing}</li>`;
        });
        ingredientsHtml += '</ul>';
    }
    
    // 조리방법 포맷팅 (줄바꿈 처리)
    let instructionsHtml = '';
    const instructions = meal.strInstructions || meal.CKG_IPDC || meal.description || meal.Description || '';
    const cookingMethod = meal.cookingMethod || meal.CKG_MTH_ACTO_NM || '';
    
    if (instructions) {
        // 조리방법을 읽기 쉽게 포맷팅
        let formattedInstructions = instructions
            .replace(/\n/g, '<br>')  // 줄바꿈 처리
            .replace(/\.\s+/g, '.<br><br>')  // 문장 끝마다 줄바꿈 추가
            .replace(/~\s+/g, '~<br>')  // ~ 표시 후 줄바꿈
            .replace(/\d+\.\s+/g, '<br><strong>$&</strong>')  // 번호 매기기 강조
            .replace(/([가-힣])\s*([가-힣])/g, '$1 $2')  // 한글 사이 공백 정리
            .replace(/<br><br><br>/g, '<br><br>');  // 연속된 줄바꿈 정리
        
        // 첫 번째 <br> 제거
        if (formattedInstructions.startsWith('<br>')) {
            formattedInstructions = formattedInstructions.substring(4);
        }
        
        // 조리방법 타입이 있으면 표시
        let methodInfo = '';
        if (cookingMethod) {
            methodInfo = `<div class="cooking-method-info"><strong>조리 방법:</strong> ${cookingMethod}</div>`;
        }
        
        instructionsHtml = `
            ${methodInfo}
            <div class="instructions-text">
                <p class="instructions-note">※ CSV 파일에는 단계별 상세 조리방법이 포함되어 있지 않습니다. 아래는 레시피 소개 및 간단한 설명입니다.</p>
                ${formattedInstructions}
            </div>
        `;
    } else {
        instructionsHtml = `
            <div class="instructions-text">
                <p style="color: #999; font-style: italic;">조리방법 정보가 없습니다.</p>
                ${cookingMethod ? `<p><strong>조리 방법:</strong> ${cookingMethod}</p>` : ''}
            </div>
        `;
    }
    
    // 모달 내용 생성
    modalBody.innerHTML = `
        <div class="recipe-detail">
            <h2 class="recipe-detail-title">${meal.strMeal || '레시피 이름 없음'}</h2>
            
            <div class="recipe-info">
                ${meal.strCategory ? `<span class="info-badge">${meal.strCategory}</span>` : ''}
                ${meal.strArea ? `<span class="info-badge">${meal.strArea}</span>` : ''}
                ${meal.cookingMethod ? `<span class="info-badge">${meal.cookingMethod}</span>` : ''}
                ${meal.cookingTime ? `<span class="info-badge">⏱ ${meal.cookingTime}</span>` : ''}
                ${meal.servingSize ? `<span class="info-badge">👥 ${meal.servingSize}</span>` : ''}
            </div>
            
            <div class="recipe-section">
                <h3 class="section-title">📋 재료</h3>
                ${ingredientsHtml || '<p>재료 정보가 없습니다.</p>'}
            </div>
            
            <div class="recipe-section">
                <h3 class="section-title">👨‍🍳 조리방법</h3>
                ${instructionsHtml}
            </div>
        </div>
    `;
    
    // 모달 표시
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden'; // 스크롤 방지
}

// 모달 닫기 이벤트
const modal = document.getElementById('recipeModal');
const closeBtn = document.querySelector('.modal-close');

if (closeBtn) {
    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    });
}

// 모달 외부 클릭 시 닫기
window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
});

// ESC 키로 모달 닫기
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.style.display === 'block') {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
});

