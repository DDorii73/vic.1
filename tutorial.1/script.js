// DOM 요소 가져오기
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const emptyMessage = document.getElementById('emptyMessage');
const searchInput = document.getElementById('searchInput');
const clearAllBtn = document.getElementById('clearAllBtn');
const totalCount = document.getElementById('totalCount');
const noResultsMessage = document.getElementById('noResultsMessage');

// 로컬 스토리지에서 할 일 목록 불러오기
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let searchQuery = '';
let draggedElement = null;
let draggedIndex = null;

// 기존 문자열 배열을 객체 배열로 변환 (호환성 처리)
function migrateTodos() {
    if (todos.length > 0 && typeof todos[0] === 'string') {
        todos = todos.map(text => ({ text: text, completed: false, priority: 2 }));
        saveTodos();
    } else if (todos.length > 0 && !todos[0].hasOwnProperty('priority')) {
        // 우선순위가 없는 기존 데이터에 기본값 추가
        todos = todos.map(todo => ({
            text: typeof todo === 'string' ? todo : todo.text,
            completed: typeof todo === 'string' ? false : todo.completed,
            priority: 2 // 기본값: 보통
        }));
        saveTodos();
    }
}

// 초기 마이그레이션 실행
migrateTodos();

// 통계 업데이트
function updateStats() {
    totalCount.textContent = todos.length;
}

// 필터링된 할 일 목록 가져오기
function getFilteredTodos() {
    let filtered = todos;
    
    if (searchQuery.trim()) {
        filtered = todos.filter(todo => 
            todo.text.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }
    
    return filtered;
}

// 페이지 로드 시 할 일 목록 표시
function renderTodos() {
    todoList.innerHTML = '';
    
    const filteredTodos = getFilteredTodos();
    
    // 검색 결과가 없을 때
    if (searchQuery.trim() && filteredTodos.length === 0) {
        emptyMessage.classList.remove('show');
        noResultsMessage.classList.add('show');
        return;
    }
    
    noResultsMessage.classList.remove('show');
    
    // 할 일이 없을 때
    if (todos.length === 0) {
        emptyMessage.classList.add('show');
        updateStats();
        return;
    }
    
    emptyMessage.classList.remove('show');
    
    // 실제 인덱스를 찾기 위한 함수
    const getOriginalIndex = (filteredIndex) => {
        const filteredTodo = filteredTodos[filteredIndex];
        return todos.indexOf(filteredTodo);
    };
    
    filteredTodos.forEach((todo, filteredIndex) => {
        const originalIndex = getOriginalIndex(filteredIndex);
        const todoObj = typeof todo === 'string' 
            ? { text: todo, completed: false, priority: 2 } 
            : { text: todo.text, completed: todo.completed || false, priority: todo.priority || 2 };
        
        const todoItem = document.createElement('div');
        todoItem.className = 'todo-item';
        todoItem.setAttribute('data-index', originalIndex);
        todoItem.classList.add(`priority-${todoObj.priority}`);
        
        // 완료 상태에 따른 클래스 추가
        if (todoObj.completed) {
            todoItem.classList.add('completed');
        }
        
        // 검색 중이 아닐 때만 드래그 가능
        if (!searchQuery.trim()) {
            todoItem.draggable = true;
            todoItem.classList.add('draggable');
        }
        
        // 드래그 핸들 아이콘
        const dragHandle = document.createElement('div');
        dragHandle.className = 'drag-handle';
        dragHandle.innerHTML = '☰';
        dragHandle.title = '드래그하여 순서 변경';
        
        // 우선순위 표시
        const priorityBadge = document.createElement('div');
        priorityBadge.className = 'priority-badge';
        priorityBadge.classList.add(`priority-${todoObj.priority}`);
        priorityBadge.innerHTML = getPriorityIcon(todoObj.priority);
        priorityBadge.title = getPriorityText(todoObj.priority);
        priorityBadge.addEventListener('click', (e) => {
            e.stopPropagation();
            changePriority(originalIndex);
        });
        
        // 완료 체크박스 아이콘
        const checkIcon = document.createElement('div');
        checkIcon.className = 'check-icon';
        checkIcon.innerHTML = todoObj.completed ? '✓' : '';
        checkIcon.title = '완료 상태 변경';
        
        const todoText = document.createElement('span');
        todoText.className = 'todo-text';
        todoText.setAttribute('data-editable', 'true');
        
        // 검색어 하이라이트
        if (searchQuery.trim()) {
            const regex = new RegExp(`(${searchQuery})`, 'gi');
            const highlightedText = todoObj.text.replace(regex, '<mark>$1</mark>');
            todoText.innerHTML = highlightedText;
        } else {
            todoText.textContent = todoObj.text;
        }
        
        // 편집 버튼
        const editBtn = document.createElement('button');
        editBtn.className = 'btn btn-edit';
        editBtn.innerHTML = '✎';
        editBtn.title = '편집';
        editBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            editTodo(originalIndex, todoText);
        });
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn btn-delete';
        deleteBtn.innerHTML = '<span class="delete-icon">✕</span>';
        deleteBtn.title = '삭제';
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // 클릭 이벤트 전파 방지
            deleteTodo(originalIndex);
        });
        
        // 항목 클릭 시 완료 상태 토글
        todoItem.addEventListener('click', (e) => {
            // 버튼, 드래그 핸들, 우선순위 배지, 체크 아이콘을 클릭한 경우는 제외
            if (e.target === deleteBtn || e.target === editBtn || e.target === dragHandle || 
                e.target === priorityBadge || e.target === checkIcon ||
                deleteBtn.contains(e.target) || editBtn.contains(e.target) || 
                dragHandle.contains(e.target) || priorityBadge.contains(e.target) ||
                checkIcon.contains(e.target)) {
                return;
            }
            toggleTodo(originalIndex);
        });
        
        todoItem.appendChild(dragHandle);
        todoItem.appendChild(priorityBadge);
        todoItem.appendChild(checkIcon);
        todoItem.appendChild(todoText);
        todoItem.appendChild(editBtn);
        todoItem.appendChild(deleteBtn);
        todoList.appendChild(todoItem);
    });
    
    // 드래그 앤 드롭 이벤트 리스너 추가 (검색 중이 아닐 때만)
    if (!searchQuery.trim()) {
        setupDragAndDrop();
    }
    
    updateStats();
}

// 할 일 추가 함수
function addTodo() {
    // 입력 필드에서 텍스트 가져오기
    const todoText = todoInput.value.trim();
    
    // 빈 입력값 체크
    if (todoText === '') {
        alert('할 일을 입력해주세요!');
        todoInput.focus();
        return;
    }
    
    // 중복 체크 (선택사항)
    const existingTodo = todos.find(t => typeof t === 'string' ? t === todoText : t.text === todoText);
    if (existingTodo) {
        if (!confirm('이미 존재하는 할 일입니다. 그래도 추가하시겠습니까?')) {
            todoInput.focus();
            return;
        }
    }
    
    // 할 일 목록에 추가 (객체 형태로)
    todos.push({ text: todoText, completed: false, priority: 2 }); // 기본 우선순위: 보통
    
    // 로컬 스토리지에 저장
    saveTodos();
    
    // 입력 필드 초기화
    todoInput.value = '';
    
    // 검색 필터 초기화 (새 항목이 바로 보이도록)
    if (searchQuery.trim()) {
        searchInput.value = '';
        searchQuery = '';
    }
    
    // 목록 다시 렌더링
    renderTodos();
    
    // 입력 필드에 포커스 유지
    todoInput.focus();
}

// 우선순위 아이콘 가져오기
function getPriorityIcon(priority) {
    switch(priority) {
        case 1: return '🔵'; // 낮음
        case 2: return '🟡'; // 보통
        case 3: return '🔴'; // 높음
        default: return '🟡';
    }
}

// 우선순위 텍스트 가져오기
function getPriorityText(priority) {
    switch(priority) {
        case 1: return '우선순위: 낮음';
        case 2: return '우선순위: 보통';
        case 3: return '우선순위: 높음';
        default: return '우선순위: 보통';
    }
}

// 우선순위 변경 함수
function changePriority(index) {
    if (todos[index]) {
        // 문자열인 경우 객체로 변환
        if (typeof todos[index] === 'string') {
            todos[index] = { text: todos[index], completed: false, priority: 2 };
        }
        // 우선순위 순환: 1 -> 2 -> 3 -> 1
        todos[index].priority = (todos[index].priority || 2) % 3 + 1;
        saveTodos();
        renderTodos();
    }
}

// 할 일 편집 함수
function editTodo(index, textElement) {
    const todo = todos[index];
    const currentText = typeof todo === 'string' ? todo : todo.text;
    
    // 입력 필드 생성
    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.className = 'edit-input';
    editInput.value = currentText;
    editInput.maxLength = 100;
    
    // 기존 텍스트를 입력 필드로 교체
    textElement.style.display = 'none';
    textElement.parentNode.insertBefore(editInput, textElement);
    editInput.focus();
    editInput.select();
    
    // 저장 함수
    const saveEdit = () => {
        const newText = editInput.value.trim();
        if (newText === '') {
            alert('할 일 내용을 입력해주세요!');
            editInput.focus();
            return;
        }
        
        if (todos[index]) {
            if (typeof todos[index] === 'string') {
                todos[index] = { text: newText, completed: false, priority: 2 };
            } else {
                todos[index].text = newText;
            }
            saveTodos();
            renderTodos();
        }
    };
    
    // 취소 함수
    const cancelEdit = () => {
        editInput.remove();
        textElement.style.display = '';
        renderTodos();
    };
    
    // Enter 키로 저장
    editInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            saveEdit();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            cancelEdit();
        }
    });
    
    // 포커스 잃을 때 저장
    editInput.addEventListener('blur', saveEdit);
}

// 할 일 완료 상태 토글 함수
function toggleTodo(index) {
    if (todos[index]) {
        // 문자열인 경우 객체로 변환
        if (typeof todos[index] === 'string') {
            todos[index] = { text: todos[index], completed: false, priority: 2 };
        }
        todos[index].completed = !todos[index].completed;
        saveTodos();
        renderTodos();
    }
}

// 할 일 삭제 함수
function deleteTodo(index) {
    if (confirm('이 할 일을 삭제하시겠습니까?')) {
        todos.splice(index, 1);
        saveTodos();
        renderTodos();
    }
}

// 전체 삭제 함수
function clearAllTodos() {
    if (todos.length === 0) {
        alert('삭제할 할 일이 없습니다.');
        return;
    }
    
    if (confirm('모든 할 일을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
        todos = [];
        saveTodos();
        searchInput.value = '';
        searchQuery = '';
        renderTodos();
    }
}

// 검색 함수
function handleSearch() {
    searchQuery = searchInput.value;
    renderTodos();
}

// 드래그 앤 드롭 설정
function setupDragAndDrop() {
    const todoItems = document.querySelectorAll('.todo-item.draggable');
    
    todoItems.forEach((item, index) => {
        item.addEventListener('dragstart', handleDragStart);
        item.addEventListener('dragover', handleDragOver);
        item.addEventListener('drop', handleDrop);
        item.addEventListener('dragend', handleDragEnd);
    });
}

// 드래그 시작
function handleDragStart(e) {
    draggedElement = this;
    draggedIndex = parseInt(this.getAttribute('data-index'));
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', this.innerHTML);
}

// 드래그 오버
function handleDragOver(e) {
    if (e.preventDefault) {
        e.preventDefault();
    }
    e.dataTransfer.dropEffect = 'move';
    
    const afterElement = getDragAfterElement(todoList, e.clientY);
    const dragging = document.querySelector('.dragging');
    
    if (afterElement == null) {
        todoList.appendChild(dragging);
    } else {
        todoList.insertBefore(dragging, afterElement);
    }
    
    return false;
}

// 드롭
function handleDrop(e) {
    if (e.stopPropagation) {
        e.stopPropagation();
    }
    
    if (draggedElement !== this) {
        const dropIndex = parseInt(this.getAttribute('data-index'));
        moveTodo(draggedIndex, dropIndex);
    }
    
    return false;
}

// 드래그 종료
function handleDragEnd(e) {
    this.classList.remove('dragging');
    
    // 모든 항목의 dragging 클래스 제거
    document.querySelectorAll('.todo-item').forEach(item => {
        item.classList.remove('dragging');
    });
}

// 드래그 후 위치 계산
function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('.todo-item:not(.dragging)')];
    
    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        
        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

// 할 일 순서 변경
function moveTodo(fromIndex, toIndex) {
    if (fromIndex === toIndex) return;
    
    const [movedItem] = todos.splice(fromIndex, 1);
    todos.splice(toIndex, 0, movedItem);
    
    saveTodos();
    renderTodos();
}

// 로컬 스토리지에 저장
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// 이벤트 리스너 설정
// '추가' 버튼 클릭 이벤트
addBtn.addEventListener('click', (e) => {
    e.preventDefault(); // 폼 제출 방지
    addTodo();
});

// 입력 필드에서 Enter 키 누를 때 추가
todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault(); // 폼 제출 방지
        addTodo();
    }
});

// 입력 필드 포커스 시 전체 선택 (편의 기능)
todoInput.addEventListener('focus', function() {
    this.select();
});

searchInput.addEventListener('input', handleSearch);

clearAllBtn.addEventListener('click', clearAllTodos);

// 초기 렌더링
renderTodos();

