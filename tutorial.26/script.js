// 스토리 데이터 구조
// 각 장면은 인덱스(숫자)로 식별되며, 텍스트와 선택지 배열을 포함합니다.
// 각 선택지는 텍스트와 다음 장면의 인덱스(nextIndex)를 가집니다.
const story = {
    0: {
        text: "당신은 운서역에 도착했습니다. 당신은 어떤 방향으로 가고 싶은가요?",
        image: "unseo station.png",
        choices: [
            { text: "서울역 방향", nextIndex: 1 },
            { text: "인천공항 방향", nextIndex: 2 }
        ]
    },
    1: {
        text: "서울역 방향 공항철도에 탑승했습니다. 빈자리가 하나도 없네요. 어떻게 할까요?",
        image: "임산부배려석.png",
        choices: [
            { text: "임산부 좌석에 앉는다", nextIndex: 3 },
            { text: "빈자리가 날 때까지 기다린다", nextIndex: 4 }
        ]
    },
    2: {
        text: "인천공항 방향 공항철도에 탑승했습니다. 외국인들이 많이 있네요. 어떻게 할까요?",
        choices: [
            { text: "에어팟을 끼고, 폰을 본다", nextIndex: 5 },
            { text: "웃으면서 인사해준다", nextIndex: 6 }
        ]
    },
    3: {
        text: "임산부 좌석에 앉아 있습니다. 사람들의 시선이 조금씩 느껴지네요.",
        image: "임산부배려석.png",
        choices: [
            { text: "눈을 감고 잠든다", nextIndex: 7 },
            { text: "일어나서 서서간다", nextIndex: 8 }
        ]
    },
    4: {
        text: "빈자리가 날 때까지 기다린 결과, 바로 앞에 빈자리가 났습니다. 어떻게 할까요?",
        choices: [
            { text: "재빨리 앉는다", nextIndex: 9 },
            { text: "서서 간다", nextIndex: 10 }
        ]
    },
    5: {
        text: "휴대폰을 계속 보고 있으니 시간이 금방 지나갑니다. 공항철도가 공덕역에 도착했습니다.",
        choices: [
            { text: "계속 휴대폰을 본다", nextIndex: 11 },
            { text: "잠시 휴대폰을 내리고 창밖을 본다", nextIndex: 12 }
        ]
    },
    6: {
        text: "웃으면서 인사해준 결과, 외국인 여자가 웃으면서 인사해줬습니다. 그녀가 당신에게 다가옵니다.",
        choices: [
            { text: "영어로 대화를 시도한다", nextIndex: 13 },
            { text: "미소만 짓고 고개를 숙인다", nextIndex: 14 }
        ]
    },
    7: {
        text: "눈을 감고 잠시 휴식을 취했습니다. 깨어보니 서울역에 거의 도착했습니다.",
        choices: [
            { text: "서울역에서 내린다", nextIndex: 15 },
            { text: "홍대입구역에서 내린다", nextIndex: 16 }
        ]
    },
    8: {
        text: "일어나서 서서 가고 있습니다. 창밖을 보니 한강이 보입니다.",
        choices: [
            { text: "창밖 풍경을 감상한다", nextIndex: 17 },
            { text: "한강 사진을 찍는다", nextIndex: 24 }
        ]
    },
    9: {
        text: "재빨리 앉았습니다. 편안하게 앉아서 여행을 즐길 수 있게 되었습니다.",
        choices: [
            { text: "잠시나마 휴식을 취한다", nextIndex: 19 },
            { text: "유튜브를 본다", nextIndex: 20 }
        ]
    },
    10: {
        text: "서서 가기로 결정했습니다. 다리가 조금 아프지만 괜찮습니다.",
        choices: [
            { text: "손잡이를 잡고 균형을 잡는다", nextIndex: 21 },
            { text: "벽에 기대어 선다", nextIndex: 22 }
        ]
    },
    11: {
        text: "계속 휴대폰을 보니 벌써 인천공항 2터미널에 도착했습니다. 시간이 정말 빨리 지나갔네요!",
        choices: [
            { text: "천천히 여유롭게 내린다", nextIndex: 23 },
            { text: "서둘러 내린다", nextIndex: 23 }
        ]
    },
    12: {
        text: "창밖을 보니 한강이 보입니다. 아름다운 풍경에 감탄합니다.",
        choices: [
            { text: "사진을 찍는다", nextIndex: 24 },
            { text: "그냥 감상만 한다", nextIndex: 25 }
        ]
    },
    13: {
        text: "영어로 대화를 시도했습니다. 그녀는 한국 여행에 대해 물어봅니다.",
        choices: [
            { text: "추천 장소를 알려준다", nextIndex: 26 },
            { text: "간단히 대답하고 끝낸다", nextIndex: 27 }
        ]
    },
    14: {
        text: "미소만 짓고 고개를 숙였습니다. 그녀도 미소를 지으며 고개를 숙입니다. 조용한 인사가 끝났습니다.",
        choices: [
            { text: "다시 시작", nextIndex: 0 },
            { text: "계속 여행", nextIndex: 28 }
        ]
    },
    15: {
        text: "서울역에 도착했습니다. 많은 사람들이 내리고 있습니다. 당신도 내립니다.",
        choices: [
            { text: "지하철로 환승한다", nextIndex: 29 },
            { text: "지상으로 나간다", nextIndex: 30 }
        ]
    },
    16: {
        text: "홍대 입구역에 도착했습니다. 어디로 갈까요?",
        choices: [
            { text: "친구들과의 약속장소로 간다", nextIndex: 31 },
            { text: "내가 가고싶었던 카페로 간다", nextIndex: 32 }
        ]
    },
    17: {
        text: "창밖 풍경을 감상하고 있습니다. 서울의 모습이 보입니다.",
        choices: [
            { text: "사진을 찍는다", nextIndex: 33 },
            { text: "그냥 감상만 한다", nextIndex: 34 }
        ]
    },
    18: {
        text: "다른 승객들과 눈을 마주쳤습니다. 한 할머니가 당신에게 자리를 권합니다.",
        choices: [
            { text: "정중히 거절한다", nextIndex: 35 },
            { text: "감사하게 앉는다", nextIndex: 36 }
        ]
    },
    19: {
        text: "음악을 들으며 여유롭게 시간을 보냅니다. 좋은 음악이 마음을 편안하게 만듭니다.",
        choices: [
            { text: "계속 듣는다", nextIndex: 37 },
            { text: "음악을 멈추고 주변을 관찰한다", nextIndex: 38 }
        ]
    },
    20: {
        text: "책을 읽기 시작했습니다. 흥미진진한 이야기에 빠져듭니다.",
        choices: [
            { text: "계속 읽는다", nextIndex: 39 },
            { text: "잠시 멈추고 쉰다", nextIndex: 40 }
        ]
    },
    21: {
        text: "손잡이를 잡고 균형을 잡았습니다. 안정감이 생겼습니다.",
        choices: [
            { text: "계속 서서 간다", nextIndex: 41 },
            { text: "빈자리를 찾아본다", nextIndex: 42 }
        ]
    },
    22: {
        text: "벽에 기대어 섰습니다. 편안한 자세가 되었습니다.",
        choices: [
            { text: "계속 서서 간다", nextIndex: 43 },
            { text: "다시 시작", nextIndex: 0 }
        ]
    },
    23: {
        text: "인천공항 2터미널에 도착했습니다! 여행의 시작입니다. 즐거운 여행 되세요!",
        ending: "엔딩: 여행의 시작",
        choices: []
    },
    24: {
        text: "한강 사진을 찍었습니다. 아름다운 추억이 되었습니다.",
        choices: [
            { text: "SNS에 올린다", nextIndex: 44 },
            { text: "사진 앨범에 저장한다", nextIndex: 45 }
        ]
    },
    25: {
        text: "풍경을 감상하며 마음이 평온해집니다. 좋은 시간이었습니다.",
        choices: [
            { text: "계속 여행", nextIndex: 46 },
            { text: "다시 시작", nextIndex: 0 }
        ]
    },
    26: {
        text: "추천 장소를 알려주니 그녀가 매우 기뻐합니다. 연락처를 교환합니다.",
        choices: [
            { text: "연락처를 교환한다", nextIndex: 47 },
            { text: "정중히 거절한다", nextIndex: 48 }
        ]
    },
    27: {
        text: "간단히 대답하고 대화를 마쳤습니다. 서로 미소를 지으며 헤어집니다.",
        choices: [
            { text: "계속 여행", nextIndex: 49 },
            { text: "다시 시작", nextIndex: 0 }
        ]
    },
    28: {
        text: "조용한 인사 후 계속 여행을 이어갑니다. 인천공항에 도착했습니다.",
        choices: [
            { text: "다시 시작", nextIndex: 0 },
            { text: "새로운 모험", nextIndex: 0 }
        ]
    },
    29: {
        text: "지하철로 환승했습니다. 새로운 목적지로 향합니다.",
        choices: [
            { text: "다시 시작", nextIndex: 0 },
            { text: "계속 탐험", nextIndex: 0 }
        ]
    },
    30: {
        text: "지상으로 나왔습니다. 서울역의 분주한 모습이 보입니다.",
        choices: [
            { text: "다시 시작", nextIndex: 0 },
            { text: "새로운 여행", nextIndex: 0 }
        ]
    },
    31: {
        text: "친구들과의 약속장소에 도착했습니다. 친구들과 함께 즐거운 시간을 보내세요!",
        ending: "엔딩: 친구들과의 즐거운 만남",
        choices: []
    },
    32: {
        text: "내가 가고싶었던 카페에 도착했습니다. 카페에서 즐거운 시간을 보내세요!",
        ending: "엔딩: 나 혼자만의 행복한 시간",
        choices: []
    },
    33: {
        text: "서울의 모습을 사진에 담았습니다. 좋은 추억이 되었습니다.",
        choices: [
            { text: "다시 시작", nextIndex: 0 },
            { text: "계속 여행", nextIndex: 0 }
        ]
    },
    34: {
        text: "서울의 모습을 감상하며 여행을 즐깁니다.",
        choices: [
            { text: "다시 시작", nextIndex: 0 },
            { text: "새로운 경험", nextIndex: 0 }
        ]
    },
    35: {
        text: "정중히 거절했습니다. 할머니가 당신의 배려심에 감동합니다.",
        choices: [
            { text: "계속 서서 간다", nextIndex: 50 },
            { text: "다시 시작", nextIndex: 0 }
        ]
    },
    36: {
        text: "감사하게 앉았습니다. 할머니와 좋은 대화를 나눕니다.",
        choices: [
            { text: "대화를 계속한다", nextIndex: 51 },
            { text: "조용히 앉아 있다", nextIndex: 52 }
        ]
    },
    37: {
        text: "음악을 계속 듣습니다. 목적지에 도착할 때까지 편안한 시간을 보냅니다.",
        choices: [
            { text: "다시 시작", nextIndex: 0 },
            { text: "새로운 여행", nextIndex: 0 }
        ]
    },
    38: {
        text: "음악을 멈추고 주변을 관찰합니다. 다양한 사람들의 모습이 흥미롭습니다.",
        choices: [
            { text: "다시 시작", nextIndex: 0 },
            { text: "계속 관찰", nextIndex: 0 }
        ]
    },
    39: {
        text: "책을 계속 읽습니다. 흥미진진한 이야기에 빠져 시간 가는 줄 모릅니다.",
        choices: [
            { text: "다시 시작", nextIndex: 0 },
            { text: "계속 읽기", nextIndex: 0 }
        ]
    },
    40: {
        text: "잠시 책을 멈추고 쉬었습니다. 눈을 감고 휴식을 취합니다.",
        choices: [
            { text: "다시 시작", nextIndex: 0 },
            { text: "계속 여행", nextIndex: 0 }
        ]
    },
    41: {
        text: "계속 서서 여행을 이어갑니다. 목적지에 도착했습니다.",
        choices: [
            { text: "다시 시작", nextIndex: 0 },
            { text: "새로운 모험", nextIndex: 0 }
        ]
    },
    42: {
        text: "빈자리를 찾아봤지만 없습니다. 계속 서서 가기로 합니다.",
        choices: [
            { text: "다시 시작", nextIndex: 0 },
            { text: "인내심을 갖고 계속", nextIndex: 0 }
        ]
    },
    43: {
        text: "벽에 기대어 편안하게 여행을 계속합니다. 목적지에 도착했습니다.",
        choices: [
            { text: "다시 시작", nextIndex: 0 },
            { text: "새로운 여행", nextIndex: 0 }
        ]
    },
    44: {
        text: "SNS에 사진을 올렸습니다. 친구들이 좋아요를 눌러줍니다!",
        choices: [
            { text: "다시 시작", nextIndex: 0 },
            { text: "계속 여행", nextIndex: 0 }
        ]
    },
    45: {
        text: "사진을 앨범에 저장했습니다. 나중에 다시 볼 수 있어 좋습니다.",
        choices: [
            { text: "다시 시작", nextIndex: 0 },
            { text: "새로운 경험", nextIndex: 0 }
        ]
    },
    46: {
        text: "평온한 마음으로 여행을 계속합니다. 목적지에 도착했습니다.",
        choices: [
            { text: "다시 시작", nextIndex: 0 },
            { text: "계속 탐험", nextIndex: 0 }
        ]
    },
    47: {
        text: "연락처를 교환했습니다. 새로운 친구를 만났습니다!",
        choices: [
            { text: "다시 시작", nextIndex: 0 },
            { text: "새로운 우정", nextIndex: 0 }
        ]
    },
    48: {
        text: "정중히 거절했습니다. 그녀도 이해해줍니다. 서로 미소를 지으며 헤어집니다.",
        choices: [
            { text: "다시 시작", nextIndex: 0 },
            { text: "계속 여행", nextIndex: 0 }
        ]
    },
    49: {
        text: "간단한 인사 후 계속 여행합니다. 목적지에 도착했습니다.",
        choices: [
            { text: "다시 시작", nextIndex: 0 },
            { text: "새로운 모험", nextIndex: 0 }
        ]
    },
    50: {
        text: "배려심 있는 모습으로 계속 여행합니다. 목적지에 도착했습니다.",
        choices: [
            { text: "다시 시작", nextIndex: 0 },
            { text: "계속 탐험", nextIndex: 0 }
        ]
    },
    51: {
        text: "할머니와 좋은 대화를 나눕니다. 따뜻한 시간이었습니다.",
        choices: [
            { text: "다시 시작", nextIndex: 0 },
            { text: "새로운 만남", nextIndex: 0 }
        ]
    },
    52: {
        text: "조용히 앉아 있습니다. 편안한 여행을 즐깁니다.",
        choices: [
            { text: "다시 시작", nextIndex: 0 },
            { text: "계속 여행", nextIndex: 0 }
        ]
    }
};

// 현재 스토리 상태 (인덱스로 관리)
let currentSceneIndex = 0;

// DOM 요소 가져오기
const storyText = document.getElementById('storyText');
const storyImage = document.getElementById('storyImage');
const endingText = document.getElementById('endingText');
const choice1Btn = document.getElementById('choice1');
const choice2Btn = document.getElementById('choice2');
const restartBtn = document.getElementById('restartBtn');

// 스토리 장면 업데이트 함수
function updateScene(sceneIndex) {
    const scene = story[sceneIndex];
    
    if (!scene) {
        storyText.textContent = "스토리가 끝났습니다.";
        choice1Btn.style.display = 'none';
        choice2Btn.style.display = 'none';
        restartBtn.style.display = 'none';
        endingText.textContent = '';
        endingText.classList.remove('show');
        return;
    }
    
    // 스토리 이미지 업데이트
    if (scene.image) {
        storyImage.src = scene.image;
        storyImage.classList.add('show');
    } else {
        storyImage.classList.remove('show');
    }
    
    // 엔딩 처리
    if (scene.ending) {
        // 엔딩 텍스트 표시
        endingText.textContent = scene.ending;
        endingText.classList.add('show');
        storyText.textContent = scene.text;
        
        // 선택지 버튼 숨기기
        choice1Btn.style.display = 'none';
        choice2Btn.style.display = 'none';
        
        // 다시하기 버튼 표시
        restartBtn.style.display = 'block';
        restartBtn.onclick = () => {
            currentSceneIndex = 0;
            endingText.textContent = '';
            endingText.classList.remove('show');
            updateScene(0);
        };
        return;
    }
    
    // 일반 장면 처리
    endingText.textContent = '';
    endingText.classList.remove('show');
    restartBtn.style.display = 'none';
    
    // 스토리 텍스트 업데이트
    storyText.textContent = scene.text;
    
    // 선택지 버튼 업데이트
    if (scene.choices && scene.choices.length >= 2) {
        choice1Btn.style.display = 'block';
        choice2Btn.style.display = 'block';
        choice1Btn.textContent = scene.choices[0].text;
        choice2Btn.textContent = scene.choices[1].text;
        
        // 버튼 클릭 이벤트 재설정
        choice1Btn.onclick = () => {
            currentSceneIndex = scene.choices[0].nextIndex;
            updateScene(currentSceneIndex);
        };
        
        choice2Btn.onclick = () => {
            currentSceneIndex = scene.choices[1].nextIndex;
            updateScene(currentSceneIndex);
        };
    } else {
        // 선택지가 없으면 버튼 숨기기
        choice1Btn.style.display = 'none';
        choice2Btn.style.display = 'none';
    }
}

// 초기 스토리 로드
updateScene(currentSceneIndex);
