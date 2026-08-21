# 트리밑에

친구에게 링크를 보내면, 그 친구가 트리 밑에 편지를 놓아두고 갈 수 있는
크리스마스 편지함 사이트입니다. 검색이나 목록으로는 다른 사람의 편지함을
찾을 수 없고, 오직 공유받은 링크로만 접근할 수 있습니다.

## 구조

- **`/`** — 이름을 입력해 나만의 편지함을 만듭니다. 생성하면 두 개의 링크가 나옵니다.
  - **공개 링크** (`/to/[slug]`) — 친구에게 공유하는 링크. 이 링크로 들어온 사람은 편지를 쓸 수 있습니다.
  - **관리 링크** (`/my/[slug]?token=...`) — 나만 보는 비밀 링크. 받은 편지를 확인할 수 있습니다. **한 번만 보여주므로 꼭 저장해두세요.**
- 계정/로그인 시스템 없음. 관리 링크의 `token` 값이 곧 비밀번호 역할을 합니다.
- 데이터는 Firebase Firestore에 저장됩니다. Firestore 보안 규칙에서 클라이언트 직접 접근은 전부 막고, 모든 읽기/쓰기는 서버(Next.js Server Actions)를 통해서만 이루어집니다.

## 처음 세팅하기

### 1. 의존성 설치 (이미 완료됨)

```bash
npm install
```

### 2. Firebase 프로젝트 만들기

1. [Firebase 콘솔](https://console.firebase.google.com/)에서 새 프로젝트를 만듭니다.
2. 왼쪽 메뉴에서 **Firestore Database**를 만듭니다 (프로덕션 모드로 시작해도 됩니다 — 클라이언트는 어차피 직접 접근하지 않습니다).
3. **프로젝트 설정 → 서비스 계정 → "새 비공개 키 생성"**을 눌러 JSON 키 파일을 내려받습니다.
4. 프로젝트 루트에 `.env.local` 파일을 만들고 (`.env.local.example` 참고), JSON 파일의 값을 옮겨 적습니다:

```
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project-id.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

`private_key` 값은 줄바꿈이 `\n`으로 이스케이프된 채로 큰따옴표 안에 그대로 붙여넣으면 됩니다.

### 3. Firestore 보안 규칙 설정 (중요)

모든 읽기/쓰기가 서버(Admin SDK)를 통해서만 일어나므로, 클라이언트의 직접 접근은
전부 막아야 합니다. Firestore 콘솔의 **규칙** 탭에 아래를 붙여넣으세요:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

### 4. 로컬에서 실행

```bash
npm run dev
```

http://localhost:3000 에서 확인합니다.

### 5. 배포 (Vercel 추천)

1. GitHub 저장소를 만들고 이 프로젝트를 push합니다.
2. [Vercel](https://vercel.com)에서 저장소를 import합니다.
3. 프로젝트 설정의 Environment Variables에 `.env.local`의 세 값(`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`)을 그대로 등록합니다.
4. 배포 후 도메인이 생기면 `NEXT_PUBLIC_SITE_URL`에도 등록해두면, 편지함 관리 페이지에 표시되는 공유 링크가 정확한 도메인으로 나옵니다.

## 기술 스택

- Next.js 16 (App Router, Server Actions)
- TypeScript
- Tailwind CSS 4
- Firebase Admin SDK (Firestore)
