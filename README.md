# 할 일 관리 앱

모바일 친화적인 할 일 목록 관리 웹 애플리케이션입니다.

## 기능

- ✅ 할 일 추가/삭제
- ✅ 할 일 편집
- ✅ 완료 상태 토글
- ✅ 우선순위 설정 (낮음/보통/높음)
- ✅ 드래그 앤 드롭으로 순서 변경
- ✅ 검색 기능
- ✅ 로컬 스토리지 저장
- ✅ 반응형 디자인

## 기술 스택

- HTML5
- CSS3
- Vanilla JavaScript
- LocalStorage API

## 배포

이 프로젝트는 Netlify를 통해 배포할 수 있습니다.

### Netlify 배포 방법

1. **GitHub에 저장소 푸시**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Netlify에서 배포**
   - [Netlify](https://www.netlify.com/)에 로그인
   - "Add new site" → "Import an existing project"
   - GitHub 저장소 선택
   - 빌드 설정:
     - Build command: (비워두기)
     - Publish directory: `.` (또는 비워두기)
   - "Deploy site" 클릭

3. **또는 Netlify CLI 사용**
   ```bash
   npm install -g netlify-cli
   netlify deploy --prod
   ```

## 로컬 실행

1. 저장소 클론
   ```bash
   git clone <repository-url>
   cd vic.1
   ```

2. 브라우저에서 `index.html` 파일 열기

또는 로컬 서버 실행:
```bash
# Python 3
python -m http.server 8000

# Node.js (http-server)
npx http-server

# PHP
php -S localhost:8000
```

브라우저에서 `http://localhost:8000` 접속

## 라이선스

MIT License




