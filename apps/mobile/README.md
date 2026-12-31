# 모운 앱 빌드와 배포

모든 명령은 **저장소 루트**에서 실행합니다. 개발 서버만 띄울 때는 `pnpm dev:mobile`을 사용합니다.

모바일 관련 PR과 main 변경 시 GitHub Actions가 플랫폼별로 GitHub에 등록된 제출 빌드의 fingerprint와 현재 코드의 fingerprint를 비교합니다. 결과에 따라 배포 방법을 선택합니다.

| 검증 결과          | 다음 단계                                                      |
| ------------------ | -------------------------------------------------------------- |
| OTA 가능           | [GitHub Actions에서 OTA 수동 배포](#ota-수동-배포)             |
| 네이티브 빌드 필요 | 해당 플랫폼만 [로컬 빌드 및 제출](#로컬-빌드-및-제출)          |
| 검증 실패          | Mobile OTA Check 로그에서 번들 생성 오류 또는 기준값 누락 확인 |

## 최초 환경 설정

| 구분    | 준비할 항목                                                  |
| ------- | ------------------------------------------------------------ |
| 공통    | Node.js 22.14 이상 (22.x), pnpm 10.27.0                      |
| iOS     | macOS, Xcode 26.4 이상, CocoaPods, fastlane                  |
| Android | JDK 17, Android SDK와 NDK, `JAVA_HOME`과 `ANDROID_HOME` 설정 |

릴리스와 검증 스크립트는 Node.js에서 TypeScript로 실행합니다. 저장소 루트에서 의존성을 설치하면 빌드 파일을 읽는 도구도 함께 설치됩니다.

Expo는 **공용 계정 `depromeet4416`**을 사용합니다. **GitHub CLI(`gh`) 없이도 빌드와 스토어 제출이 가능합니다.** 이 경우 제출 후 [fingerprint를 수동으로 등록](#fingerprint-수동-등록)합니다.

```bash
corepack enable
pnpm install --frozen-lockfile

# 이미 해당 계정으로 로그인했다면 login 단계는 생략합니다
npx --yes eas-cli@28.5.0 login
npx --yes eas-cli@28.5.0 whoami
(cd apps/mobile && npx --yes eas-cli@28.5.0 project:info)
```

프로젝트가 `@depromeet4416/moun`인지 확인합니다. 다른 프로젝트가 표시되거나 새 프로젝트 생성을 묻는다면 중단하고 로그인 계정을 확인합니다.

[Expo 환경변수](https://expo.dev/accounts/depromeet4416/projects/moun/environment-variables)에서 production의 `EXPO_PUBLIC_WEB_URL`을 공개 HTTPS 주소(현재 `https://moun.today`)로 설정합니다. 릴리스 명령은 이 값을 조회한 뒤 빌드를 시작합니다.

기존 EAS 서명 정보와 제출 키를 사용합니다. 공용 계정 비밀번호, 인증 코드, Apple 개인 계정 정보, 서비스 계정 JSON은 저장소나 PR에 남기지 않습니다. GitHub Actions의 `EXPO_TOKEN`도 로컬에 복사할 필요가 없습니다.

### 앱 아이콘 변경

iOS와 Android는 `assets/icon.png`를 함께 사용합니다. [Android 아이콘 플러그인](./plugins/with-adaptive-icon-inset.cjs)이 Expo prebuild 시 일반, 원형 아이콘의 전경에 여백을 추가하므로 원본에 여백을 중복 적용하지 않습니다. 아이콘 변경은 네이티브 빌드가 필요합니다.

### 선택 사항 — fingerprint 자동 갱신

자동 갱신을 원하면 GitHub CLI를 설치하고 **본인 GitHub 계정**으로 로그인합니다. 해당 계정에 Actions 저장소 변수 읽기와 쓰기 권한이 있어야 합니다.

```bash
brew install gh  # macOS에서 Homebrew를 사용하는 경우
gh auth login
gh auth status
```

빌드 시작 시 `gh`가 없거나 인증, 권한, 네트워크 문제로 기존 변수를 읽지 못하면 경고를 표시하고 빌드와 제출을 계속합니다. 이 실행에서는 GitHub에 값을 쓰지 않습니다.

### 선택 사항 — GitHub Actions 알림 받기

본인이 실행한 워크플로의 완료 알림을 GitHub와 이메일로 받으려면 팀원 각자가 **본인 GitHub 계정**에서 설정합니다. 이 설정은 다른 저장소에도 적용됩니다.

1. [GitHub 개인 알림 설정](https://github.com/settings/notifications)에서 **System → Actions** 드롭다운을 엽니다.
2. **On GitHub**와 **Email**을 모두 선택합니다.
3. 성공 알림도 받으려면 **Only notify for failed workflows**를 해제하고 **Save**를 누릅니다.

OTA는 한 플랫폼만 게시돼도 워크플로가 성공할 수 있습니다. 알림에서 실행 내역을 열고 **Summary → OTA 게시 결과**에서 플랫폼별 게시 여부를 확인합니다.

## 로컬 빌드 및 제출

> [!WARNING]
> 릴리스 명령은 **현재 작업 폴더의 코드로 빌드하고 실제 스토어에 제출**합니다. 같은 플랫폼은 한 번에 한 명만 진행합니다.

먼저 `git status --short`로 미커밋 변경을 확인합니다. 변경 사항이 있다면 정리한 뒤 진행합니다. 최신 main을 제출하는 경우 다음 순서로 코드를 준비합니다.

```bash
git switch main
git pull --ff-only origin main
git log -1 --oneline
pnpm install --frozen-lockfile
```

제출할 커밋을 확인한 뒤 필요한 플랫폼의 명령만 실행합니다.

### iOS → TestFlight

```bash
pnpm mobile:release:ios
```

- 기존 서명 정보가 유효하면 `Do you want to log in to your Apple account?` 질문에 **No**를 선택합니다.
- 로컬 iOS 릴리스 명령은 `SENTRY_DISABLE_AUTO_UPLOAD=true`로 Sentry 소스맵 자동 업로드를 끕니다. 이 빌드의 오류 추적에 소스맵이 필요하면 별도로 업로드합니다.
- [제출 설정](./eas.json)의 앱 ID `6845638974`와 EAS에 연결된 App Store Connect API Key를 사용합니다.
- 제출 후 [모운 TestFlight](https://appstoreconnect.apple.com/apps/6845638974/testflight/ios)에서 빌드 처리 상태와 테스트 그룹을 확인합니다.

### Android → Google Play 내부 테스트

```bash
pnpm mobile:release:android
```

- 기존 Android Keystore와 EAS에 등록된 서비스 계정으로 `com.depromeet.moun` 앱의 `internal` 트랙에 제출합니다.
- 제출 후 [Google Play Console](https://play.google.com/console/)에서 모운 → 테스트 → 내부 테스트로 이동해 릴리스 상태와 테스터 접근 여부를 확인합니다.

### Android → Google Play 비공개 테스트

```bash
pnpm mobile:release:android:closed
```

production 설정으로 로컬 AAB를 빌드하고 검증한 뒤 EAS CLI의 `closed` 제출 프로필로 [비공개 테스트 → 출시 테스트](https://play.google.com/console/u/0/developers/6034174058264640836/app/4973534638584474262/tracks/4700272323573234140)에만 제출합니다. 이 명령은 Sentry 소스맵 자동 업로드를 끕니다. 내부 테스트와 비공개 테스트가 같은 Android fingerprint 변수를 사용하므로 두 트랙을 동시에 제출하지 마세요.

이미 빌드한 **미제출** AAB를 사용할 때만 `pnpm mobile:release:android:closed --path /path/to/moun.aab`를 실행합니다. 기존 파일도 동일하게 검증합니다. 제출 후 Google Play 심사 및 테스터 제공 여부는 콘솔에서 확인합니다.

인증서, 프로비저닝 프로파일 또는 서명 키를 새로 발급하거나 교체하라는 메시지가 나오면 중단하고 서명 담당자에게 확인합니다.

### 제출 결과 확인

[릴리스 스크립트](./scripts/release.ts)는 실행마다 별도 폴더에 빌드 파일을 저장하고, 해당 파일에서 fingerprint를 추출합니다. 같은 파일을 `eas submit --wait`로 제출하고 성공한 뒤에만 해당 플랫폼의 기준값을 갱신하거나 수동 등록 방법을 출력합니다.

IPA의 `main.jsbundle` 또는 AAB의 `base/assets/index.android.bundle`이 없거나 비어 있거나, 번들에서 production 웹 주소를 찾지 못하면 제출 전에 중단합니다. 이때는 GitHub 기준값도 변경하지 않습니다.

| 플랫폼  | 빌드 파일                             | 기준값                       |
| ------- | ------------------------------------- | ---------------------------- |
| iOS     | `~/Downloads/moun-ios-…/moun.ipa`     | `MOBILE_OTA_IOS_RUNTIME`     |
| Android | `~/Downloads/moun-android-…/moun.aab` | `MOBILE_OTA_ANDROID_RUNTIME` |

터미널에 `갱신 확인 완료` 또는 `이미 동일한 기준값입니다`가 표시되면 기준값 확인까지 끝난 상태입니다. 스토어 처리와 테스터 설치 가능 여부는 각 콘솔에서 별도로 확인합니다.

### fingerprint 수동 등록

`GitHub 자동 갱신 생략` 경고가 표시되면 제출은 완료된 상태입니다. **다시 제출하지 마세요.**

1. [EAS 제출 내역](https://expo.dev/accounts/depromeet4416/projects/moun/submissions)에서 방금 제출한 파일이 해당 플랫폼의 최신 성공 건인지 확인합니다. 다른 팀원이 더 최근에 제출했다면 이전 값으로 덮어쓰지 않습니다.
2. [GitHub Actions → Variables](https://github.com/depromeet/19th-team4-client/settings/variables/actions)의 **Repository variables**에서 터미널에 표시된 변수 이름을 찾습니다.
3. 기존 값과 다르면 편집 버튼을 누르고 `=` 오른쪽의 40자리 fingerprint만 붙여 넣어 저장합니다. 변수가 없다면 **New repository variable**로 추가합니다.
4. 편집 권한이 없다면 담당자에게 플랫폼, 제출 내역, 변수 이름과 fingerprint를 전달합니다.

수동 등록 전까지 PR과 main 검증 및 OTA 배포는 기존 기준값을 사용합니다. 등록 후 이미 실행된 검증 결과를 갱신하려면 해당 검증을 다시 실행합니다.

### 제출이 중단되거나 기준값 갱신에 실패한 경우

- 빌드, 파일 검증 또는 제출이 실패하면 기존 기준값을 유지합니다.
- 제출 도중 터미널을 닫았다면 다시 실행하기 전에 [EAS 제출 내역](https://expo.dev/accounts/depromeet4416/projects/moun/submissions)을 확인합니다.
- 제출 후 변수 쓰기나 재확인에 실패하거나 실행 중 기준값이 변경되면 명령이 오류로 끝납니다. 이미 제출이 완료됐으므로 [수동 등록 절차](#fingerprint-수동-등록)에 따라 저장된 값을 먼저 확인합니다.

개별 EAS 명령이나 스토어 콘솔로 직접 제출한 경우에도 기준값은 수동으로 갱신합니다.

### 기존 파일에서 fingerprint만 확인

아래 명령은 기존 파일의 앱 식별자, Expo 프로젝트, production 채널과 업데이트 설정을 검사하고 fingerprint를 출력합니다. 빌드, 제출, GitHub 변수 변경은 수행하지 않습니다.

```bash
pnpm mobile:fingerprint ios /path/to/submitted.ipa
pnpm mobile:fingerprint android /path/to/submitted.aab
```

릴리스 절차와 호환성 검증 테스트는 `pnpm --filter mobile test`로 실행합니다. Vitest에서 EAS와 GitHub 명령을 모의 처리합니다.

## OTA 수동 배포

1. [Mobile OTA Deploy](https://github.com/depromeet/19th-team4-client/actions/workflows/mobile-ota-deploy.yml)에서 **Run workflow**를 선택합니다.
2. 브랜치 `main`과 대상 플랫폼(`ios`, `android`, `all`)을 선택하고 배포 메시지를 입력합니다.
3. 실행 후 **Summary → OTA 게시 결과**에서 게시 건수와 플랫폼별 결과를 확인합니다. `게시 완료` 링크로 EAS 업데이트 내역을 열 수 있습니다.

| 선택한 플랫폼의 결과                         | 워크플로 상태                           |
| -------------------------------------------- | --------------------------------------- |
| 모두 게시 확인                               | 성공                                    |
| 한쪽 게시 완료, 다른 쪽은 네이티브 빌드 필요 | 성공, 부분 게시 경고                    |
| 게시 확인 0건                                | 실패                                    |
| 검증 오류, 게시 확인 실패 또는 결과 누락     | 다른 플랫폼의 게시 여부와 관계없이 실패 |

워크플로가 실패해도 이미 게시된 업데이트는 유지됩니다. [EAS 업데이트 내역](https://expo.dev/accounts/depromeet4416/projects/moun/updates)을 확인하고 필요한 플랫폼만 다시 실행합니다.

main 머지나 기준값 갱신만으로 OTA가 게시되지는 않습니다. 배포 직전 production 환경과 런타임을 재검증합니다. 실행 중 모바일 변경이 추가되어 중단되면 최신 main에서 다시 실행합니다.
