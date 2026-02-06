// Hugging Face API 설정
// API 토큰을 얻으려면: https://huggingface.co/settings/tokens
const HUGGINGFACE_API_TOKEN = 'YOUR_HUGGINGFACE_TOKEN_HERE';

// 사용할 모델 선택 (텍스트 생성 모델)
// 추천 모델: 
// - microsoft/Phi-3-mini-4k-instruct (빠르고 효율적)
// - meta-llama/Llama-3.1-8B-Instruct (더 정확함)
// - google/gemma-2-2b-it (경량 모델)
const HUGGINGFACE_MODEL = 'microsoft/Phi-3-mini-4k-instruct';

// DOM 요소 가져오기
const wordInput = document.getElementById('wordInput');
const generateBtn = document.getElementById('generateBtn');
const shuffleBtn = document.getElementById('shuffleBtn');
const paletteContainer = document.getElementById('paletteContainer');
const downloadBtn = document.getElementById('downloadBtn');
const downloadSection = document.getElementById('downloadSection');

// 현재 팔레트 저장
let currentPalette = [];
let currentWord = '';

// 로딩 화면 표시
function showLoading() {
    paletteContainer.innerHTML = `
        <div class="loading">
            <div class="loading-spinner"></div>
            <p class="placeholder-text">Hugging Face AI가 컬러 팔레트를 생성하고 있습니다...</p>
        </div>
    `;
}

// 오류 메시지 표시
function showError(message, details = '', showFallback = true) {
    let errorHtml = `
        <div class="error-message">
            <strong>⚠️ 오류가 발생했습니다</strong>
            <p>${message}</p>
    `;
    
    if (details) {
        errorHtml += `<p style="font-size: 0.85rem; margin-top: 10px;">${details}</p>`;
    }
    
    errorHtml += `</div>`;
    
    if (showFallback) {
        errorHtml += `
            <div class="fallback-notice" style="margin-top: 20px;">
                💡 대체 팔레트를 표시합니다.
            </div>
        `;
    }
    
    paletteContainer.innerHTML = errorHtml;
}

// HEX 색상을 RGB로 변환
function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
}

// RGB를 HEX로 변환
function rgbToHex(r, g, b) {
    return "#" + [r, g, b].map(x => {
        const hex = x.toString(16);
        return hex.length === 1 ? "0" + hex : hex;
    }).join("");
}

// 보색 계산 함수
function getComplementaryColor(hex) {
    const rgb = hexToRgb(hex);
    if (!rgb) return hex;
    
    // 보색: 각 RGB 값을 255에서 빼기
    const compR = 255 - rgb.r;
    const compG = 255 - rgb.g;
    const compB = 255 - rgb.b;
    
    return rgbToHex(compR, compG, compB);
}

// JSON 다운로드 함수
function downloadPaletteAsJSON() {
    if (currentPalette.length === 0) {
        alert('다운로드할 팔레트가 없습니다.');
        return;
    }

    const paletteData = {
        name: currentWord || 'color-palette',
        word: currentWord,
        colors: currentPalette,
        createdAt: new Date().toISOString(),
        format: 'hex'
    };

    const jsonString = JSON.stringify(paletteData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `palette-${currentWord || 'colors'}-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
}

// 색상 팔레트 표시
function displayPalette(colors, showFallbackNotice = false) {
    if (!colors || colors.length === 0) {
        showError('색상을 생성할 수 없습니다.', '다시 시도해주세요.', false);
        downloadSection.style.display = 'none';
        return;
    }

    const colorBoxes = colors.map((color, index) => {
        const complementaryColor = getComplementaryColor(color);
        const gradientStyle = `background: linear-gradient(135deg, ${color} 0%, ${complementaryColor} 100%);`;
        
        return `
            <div class="color-box" id="color-box-${index}" style="${gradientStyle}" onclick="copyColor('${color}', ${index})">
                <div class="color-code">${color.toUpperCase()}</div>
                <div class="copy-toast" id="toast-${index}">복사됨!</div>
            </div>
        `;
    }).join('');

    let html = '';
    if (showFallbackNotice) {
        html += `
            <div class="fallback-notice">
                💡 Hugging Face API 호출에 실패하여 대체 팔레트를 표시합니다.
            </div>
        `;
    }
    
    html += `<div class="palette-grid">${colorBoxes}</div>`;
    paletteContainer.innerHTML = html;
    
    // 다운로드 버튼 표시
    downloadSection.style.display = 'flex';
}

// 은은한 효과음 재생 함수
function playCopySound() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        // 부드러운 톤 설정 (800Hz - 은은한 높은 톤)
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        
        // 볼륨 조절 (은은하게)
        gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
        
        // 연결
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // 짧게 재생 (0.15초)
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.15);
    } catch (error) {
        // 오디오 컨텍스트 생성 실패 시 조용히 실패 (사용자 경험 방해 안 함)
        console.debug('효과음 재생 실패:', error);
    }
}

// 색상 복사 함수
function copyColor(color, index) {
    navigator.clipboard.writeText(color).then(() => {
        // 은은한 효과음 재생
        playCopySound();
        
        // 토스트 메시지 표시
        const toast = document.getElementById(`toast-${index}`);
        if (toast) {
            toast.classList.add('show');
            
            // 2초 후 토스트 메시지 숨기기
            setTimeout(() => {
                toast.classList.remove('show');
            }, 2000);
        }
    }).catch((err) => {
        console.error('클립보드 복사 실패:', err);
        // 복사 실패 시에도 토스트 표시
        const toast = document.getElementById(`toast-${index}`);
        if (toast) {
            toast.textContent = '복사 실패';
            toast.classList.add('show');
            setTimeout(() => {
                toast.classList.remove('show');
                toast.textContent = '복사됨!';
            }, 2000);
        }
    });
}

// API 토큰 유효성 검사
function isApiKeyValid() {
    return HUGGINGFACE_API_TOKEN && 
           HUGGINGFACE_API_TOKEN !== 'YOUR_HUGGINGFACE_TOKEN_HERE' && 
           HUGGINGFACE_API_TOKEN.trim().length > 0;
}

// API 오류 타입별 메시지 반환
function getApiErrorMessage(status, errorData) {
    switch (status) {
        case 401:
            return 'API 토큰이 유효하지 않습니다.';
        case 403:
            return 'API 접근이 거부되었습니다. API 토큰 권한을 확인해주세요.';
        case 429:
            return 'API 요청 한도를 초과했습니다. 잠시 후 다시 시도해주세요.';
        case 503:
            // Hugging Face는 모델이 로딩 중일 때 503을 반환
            return '모델이 로딩 중입니다. 잠시 후 다시 시도해주세요.';
        case 500:
        case 502:
            return '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
        default:
            return errorData?.error || errorData?.error?.message || '알 수 없는 오류가 발생했습니다.';
    }
}

// 타임아웃을 포함한 fetch 요청
async function fetchWithTimeout(url, options, timeout = 10000) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    
    try {
        const response = await fetch(url, {
            ...options,
            signal: controller.signal
        });
        clearTimeout(timeoutId);
        return response;
    } catch (error) {
        clearTimeout(timeoutId);
        if (error.name === 'AbortError') {
            throw new Error('요청 시간이 초과되었습니다. 네트워크 연결을 확인해주세요.');
        }
        throw error;
    }
}

// Hugging Face API를 사용하여 색상 팔레트 생성
async function generateColorPalette(word) {
    // API 토큰 검사
    if (!isApiKeyValid()) {
        console.warn('Hugging Face API 토큰이 설정되지 않았습니다. 대체 팔레트를 사용합니다.');
        throw new Error('API_KEY_NOT_SET');
    }

    try {
        // Hugging Face Inference API 호출 (타임아웃 30초 - 모델 로딩 시간 고려)
        const prompt = `당신은 색상 전문가입니다. "${word}"라는 단어에 어울리는 5개의 다채로운 HEX 색상 코드를 JSON 배열 형식으로만 반환해주세요. 예: ["#FF5733", "#33FF57", "#3357FF", "#FF33F5", "#F5FF33"]`;

        const response = await fetchWithTimeout(
            `https://api-inference.huggingface.co/models/${HUGGINGFACE_MODEL}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${HUGGINGFACE_API_TOKEN}`
                },
                body: JSON.stringify({
                    inputs: prompt,
                    parameters: {
                        max_new_tokens: 200,
                        temperature: 0.7,
                        return_full_text: false
                    }
                })
            },
            30000 // 30초 타임아웃 (모델 로딩 시간 고려)
        );

        // 응답 상태 확인
        if (!response.ok) {
            let errorData = {};
            try {
                errorData = await response.json();
            } catch (e) {
                // JSON 파싱 실패 시 빈 객체 사용
            }
            
            // 상세한 오류 로깅
            console.error('Hugging Face API 오류:', {
                status: response.status,
                statusText: response.statusText,
                errorData: errorData
            });
            
            // 503 오류는 모델이 로딩 중일 수 있으므로 재시도 안내
            if (response.status === 503) {
                const estimatedTime = errorData?.estimated_time || 10;
                throw new Error(`API_ERROR_503: 모델이 로딩 중입니다. 약 ${Math.ceil(estimatedTime)}초 후 다시 시도해주세요.`);
            }
            
            const errorMessage = getApiErrorMessage(response.status, errorData);
            throw new Error(`API_ERROR_${response.status}: ${errorMessage}`);
        }

        // 응답 데이터 파싱
        let data;
        try {
            data = await response.json();
        } catch (e) {
            throw new Error('API 응답을 파싱할 수 없습니다.');
        }

        // Hugging Face API 응답 형식 처리
        // 응답은 배열 형태일 수 있음: [{"generated_text": "..."}]
        let generatedText = '';
        
        if (Array.isArray(data) && data.length > 0) {
            generatedText = data[0].generated_text || data[0].text || '';
        } else if (data.generated_text) {
            generatedText = data.generated_text;
        } else if (typeof data === 'string') {
            generatedText = data;
        } else {
            throw new Error('API 응답 형식이 올바르지 않습니다.');
        }

        const content = generatedText.trim();
        
        // JSON 배열 추출
        let colors = [];
        try {
            // JSON 배열이 포함된 텍스트에서 배열 추출
            const jsonMatch = content.match(/\[.*?\]/);
            if (jsonMatch) {
                colors = JSON.parse(jsonMatch[0]);
            } else {
                // JSON이 아닌 경우, HEX 코드 패턴으로 추출
                const hexPattern = /#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})\b/g;
                const matches = content.match(hexPattern);
                if (matches) {
                    colors = matches.slice(0, 5);
                }
            }
        } catch (e) {
            // 파싱 실패 시 HEX 코드 패턴으로 추출
            const hexPattern = /#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})\b/g;
            const matches = content.match(hexPattern);
            if (matches) {
                colors = matches.slice(0, 5);
            }
        }

        // 5개가 안 되면 랜덤 색상으로 채우기
        while (colors.length < 5) {
            colors.push(generateRandomColor());
        }

        return colors.slice(0, 5);
    } catch (error) {
        console.error('Hugging Face API 호출 오류:', error);
        console.error('오류 상세 정보:', {
            message: error.message,
            name: error.name,
            stack: error.stack
        });
        
        // CORS 오류 확인
        if (error.message.includes('CORS') || error.message.includes('Access-Control-Allow-Origin')) {
            throw new Error('CORS 오류: 브라우저에서 직접 Hugging Face API를 호출할 수 없습니다. 백엔드 서버를 통해 호출하거나 CORS 프록시를 사용해야 합니다.');
        }
        
        // 네트워크 오류 처리
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
            throw new Error('네트워크 연결을 확인해주세요. 인터넷 연결 상태를 확인하고 다시 시도해주세요.');
        }
        
        // 타임아웃 오류는 이미 메시지가 포함되어 있음
        if (error.message.includes('시간이 초과')) {
            throw error;
        }
        
        // API 토큰 관련 오류
        if (error.message.includes('API_KEY_NOT_SET')) {
            throw error;
        }
        
        // 기타 오류는 원본 메시지 전달
        throw error;
    }
}

// 랜덤 색상 생성 (API 실패 시 대체)
function generateRandomPalette(word) {
    const palettes = {
        '바다': ['#1E3A8A', '#3B82F6', '#60A5FA', '#93C5FD', '#DBEAFE'],
        '숲': ['#064E3B', '#059669', '#10B981', '#34D399', '#6EE7B7'],
        '일몰': ['#7C2D12', '#EA580C', '#F97316', '#FB923C', '#FED7AA'],
        '도시': ['#1F2937', '#374151', '#4B5563', '#6B7280', '#9CA3AF'],
        '꽃': ['#BE185D', '#EC4899', '#F472B6', '#F9A8D4', '#FCE7F3'],
        '하늘': ['#0C4A6E', '#0369A1', '#0284C7', '#38BDF8', '#BAE6FD']
    };

    // 단어에 맞는 팔레트가 있으면 사용
    for (const [key, colors] of Object.entries(palettes)) {
        if (word.includes(key)) {
            return colors;
        }
    }

    // 없으면 랜덤 생성
    return Array.from({ length: 5 }, () => generateRandomColor());
}

// 랜덤 색상 생성
function generateRandomColor() {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
}

// 다운로드 버튼 클릭 이벤트
downloadBtn.addEventListener('click', () => {
    downloadPaletteAsJSON();
});

// 생성 버튼 클릭 이벤트
generateBtn.addEventListener('click', async () => {
    const word = wordInput.value.trim();
    
    if (!word) {
        alert('단어를 입력해주세요!');
        return;
    }
    
    currentWord = word;
    showLoading();
    downloadSection.style.display = 'none';
    
    try {
        const colors = await generateColorPalette(word);
        currentPalette = colors;
        displayPalette(colors, false);
    } catch (error) {
        console.error('색상 생성 오류:', error);
        
        // 오류 메시지 추출
        let errorMessage = '색상 생성 중 오류가 발생했습니다.';
        let errorDetails = '';
        
        if (error.message.includes('API_KEY_NOT_SET')) {
            errorMessage = 'Hugging Face API 토큰이 설정되지 않았습니다.';
            errorDetails = 'script.js 파일에서 HUGGINGFACE_API_TOKEN을 설정해주세요. 토큰은 https://huggingface.co/settings/tokens 에서 발급받을 수 있습니다. API 토큰 없이도 대체 팔레트를 사용할 수 있습니다.';
        } else if (error.message.includes('CORS')) {
            errorMessage = 'CORS 오류가 발생했습니다.';
            errorDetails = '브라우저에서 직접 Hugging Face API를 호출할 수 없습니다. 브라우저 콘솔(F12)에서 자세한 오류를 확인하세요.';
        } else if (error.message.includes('API_ERROR_')) {
            const parts = error.message.split(': ');
            errorMessage = parts[1] || 'API 호출에 실패했습니다.';
            errorDetails = '대체 팔레트를 표시합니다.';
        } else if (error.message.includes('네트워크')) {
            errorMessage = error.message;
            errorDetails = '인터넷 연결을 확인하고 다시 시도해주세요.';
        } else if (error.message.includes('시간이 초과')) {
            errorMessage = error.message;
            errorDetails = '네트워크가 느리거나 서버 응답이 지연되고 있습니다.';
        } else {
            errorMessage = error.message || errorMessage;
        }
        
        // 오류 표시 후 대체 팔레트 생성
        showError(errorMessage, errorDetails, true);
        
        // 대체 팔레트 생성 및 표시
        try {
            const fallbackColors = generateRandomPalette(word);
            currentPalette = fallbackColors;
            currentWord = word;
            
            // 잠시 후 대체 팔레트 표시
            setTimeout(() => {
                displayPalette(fallbackColors, true);
            }, 2000);
        } catch (fallbackError) {
            console.error('대체 팔레트 생성 오류:', fallbackError);
        }
    }
});

// 셔플 버튼 클릭 이벤트
shuffleBtn.addEventListener('click', async () => {
    if (currentPalette.length === 0) {
        alert('먼저 색상 팔레트를 생성해주세요!');
        return;
    }
    
    showLoading();
    
    // 현재 팔레트를 섞어서 새로운 조합 생성
    const shuffled = [...currentPalette].sort(() => Math.random() - 0.5);
    
    // 약간의 랜덤 변형 추가
    const modified = shuffled.map(color => {
        // 20% 확률로 새로운 랜덤 색상으로 교체
        if (Math.random() < 0.2) {
            return generateRandomColor();
        }
        return color;
    });
    
    setTimeout(() => {
        currentPalette = modified;
        displayPalette(modified);
    }, 500);
});

// Enter 키로도 생성 가능하도록
wordInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        generateBtn.click();
    }
});

