# AI 컬러 팔레트 생성기

Hugging Face API를 사용하여 단어에서 컬러 팔레트를 생성하는 웹 애플리케이션입니다.

## 기능

- 단어 입력을 통한 AI 기반 컬러 팔레트 생성
- 생성된 팔레트 셔플 기능
- 색상 코드 클릭 시 클립보드 복사
- API 실패 시 자동 대체 팔레트 생성

## 설정 방법

### 1. Hugging Face API 토큰 발급

1. [Hugging Face](https://huggingface.co/)에 가입하거나 로그인합니다.
2. [Settings > Access Tokens](https://huggingface.co/settings/tokens) 페이지로 이동합니다.
3. "New token" 버튼을 클릭하여 새 토큰을 생성합니다.
4. 토큰 이름을 입력하고 "Read" 권한을 선택합니다.
5. 생성된 토큰을 복사합니다.

### 2. API 토큰 설정

`script.js` 파일을 열고 다음 부분을 수정합니다:

```javascript
const HUGGINGFACE_API_TOKEN = '여기에_발급받은_토큰_입력';
```

### 3. 모델 선택 (선택사항)

기본 모델은 `microsoft/Phi-3-mini-4k-instruct`입니다. 다른 모델을 사용하려면:

```javascript
const HUGGINGFACE_MODEL = '사용할_모델_이름';
```

**추천 모델:**
- `microsoft/Phi-3-mini-4k-instruct` - 빠르고 효율적 (기본값)
- `meta-llama/Llama-3.1-8B-Instruct` - 더 정확함
- `google/gemma-2-2b-it` - 경량 모델

## 사용 방법

1. `index.html` 파일을 브라우저에서 엽니다.
2. 단어 입력 상자에 원하는 단어를 입력합니다 (예: "바다", "숲", "일몰").
3. "생성" 버튼을 클릭합니다.
4. AI가 생성한 5개의 색상 팔레트가 표시됩니다.
5. "셔플" 버튼을 클릭하여 팔레트를 섞을 수 있습니다.
6. 각 색상 사각형을 클릭하면 색상 코드가 클립보드에 복사됩니다.

## API 없이 사용하기

API 토큰을 설정하지 않아도 미리 정의된 팔레트나 랜덤 색상으로 작동합니다.

## 참고사항

- Hugging Face API는 무료로 사용할 수 있지만, 모델이 로딩 중일 때는 503 오류가 발생할 수 있습니다. 이 경우 잠시 후 다시 시도해주세요.
- 첫 요청 시 모델 로딩으로 인해 응답 시간이 길어질 수 있습니다 (최대 30초).
- API 토큰은 절대 공개 저장소에 커밋하지 마세요.

## 기술 스택

- HTML5
- CSS3
- JavaScript (Vanilla)
- Hugging Face Inference API

