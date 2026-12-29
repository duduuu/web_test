# Obsidian Sync 작동 방식과 사용 여부 확인 방법

> 조사일: 2026-12-29 · 대상: Obsidian 데스크톱 1.16.2
>
> 목적: 사내에서 Obsidian Sync를 쓰는 PC를 찾고, 데이터가 외부로 나가는 경로를 파악합니다.

## 요약

- Obsidian 앱은 오픈소스가 아닙니다.
- Sync 사용 여부는 **`sync-숫자.obsidian.md` 접속 기록**으로 확인합니다.
- `sync-*`, `api`, `releases`가 같은 IP를 함께 쓰므로 **IP로는 구분할 수 없습니다.** 호스트 이름이 남는 로그가 필요합니다.
- OneDrive, Git, 커뮤니티 플러그인으로 하는 동기화는 이 방법으로 찾을 수 없습니다.

## 근거와 한계

| 표시 | 의미 |
|---|---|
| [문서] | Obsidian 공식 문서에 있는 내용 |
| [앱] | 공식 배포본 1.16.2에서 확인한 동작 |
| [DNS] | 2026-12-29에 공개 DNS(1.1.1.1)로 조회한 결과 |

- 실제 트래픽은 캡처하지 않았습니다.
- [약관](https://obsidian.md/terms)은 소프트웨어의 역공학을 제한합니다. 이 문서에는 앱 코드를 싣지 않았습니다. 회사 보고서에는 [문서] 항목과 자체 네트워크 로그를 근거로 쓰는 것을 권합니다.

## 오픈소스 여부

배포된 앱의 라이선스 표기는 `UNLICENSED`입니다. [obsidianmd GitHub](https://github.com/obsidianmd)에는 플러그인 API 타입 정의, 도움말, 배포 파일, 일부 플러그인 등이 공개되어 있고 앱 본체의 소스는 없습니다.

## 작동 방식

```mermaid
sequenceDiagram
    participant A as 기기 A
    participant API as api.obsidian.md
    participant S as sync-xx.obsidian.md
    participant B as 기기 B
    A->>API: 로그인, 원격 보관함 목록 조회 (HTTPS)
    API-->>A: 보관함 정보
    A->>S: WebSocket 연결 (WSS 443)
    B->>S: WebSocket 연결 (WSS 443)
    A->>S: 암호화한 변경 파일 업로드
    S-->>B: 변경 알림과 암호화된 파일
```

1. `api.obsidian.md`에 로그인하고 원격 보관함 목록을 받습니다. [앱]
2. 보관함에 지정된 `wss://sync-xx.obsidian.md`에 연결합니다. [앱]
3. 바뀐 파일을 암호화해 최대 2MB씩 나눠 올립니다. 다른 기기의 변경도 같은 연결로 받습니다. [앱]
4. 연결은 ping을 보내며 유지됩니다. [앱]

### 서버로 가는 정보

| 정보 | 상태 | 근거 |
|---|---|---|
| 파일 내용, 파일 경로 | 암호화 | [문서] [앱] |
| 어느 기기가 언제 올리거나 지웠는지 | 서버가 볼 수 있음 | [문서] |
| 확장자, 암호화된 크기, 생성·수정 시각, 기기 이름 | 파일 암호화 없이 전송 (통신 구간은 TLS) | [앱] |
| 원격 보관함 이름 | 파일 암호화 없이 전송 (통신 구간은 TLS) | [앱] |

### 암호화와 보관

- 기본값은 종단간 암호화(AES-256-GCM, scrypt)입니다. "표준 암호화"를 고르면 Obsidian이 키를 관리합니다. [[문서]](https://obsidian.md/help/sync/security)
- 서버는 DigitalOcean에 있으며 지역은 싱가포르, 프랑크푸르트, 샌프란시스코, 시드니입니다. [[문서]](https://obsidian.md/help/sync/security)
- 이전 버전 보관 기간은 Standard 1개월, Plus 12개월입니다. 첨부 파일은 최대 2주입니다. [[문서]](https://obsidian.md/help/sync/plans)

종단간 암호화는 Obsidian 측이 내용을 읽지 못하게 할 뿐입니다. **사용자가 회사 자료를 개인 기기로 옮기는 것은 막지 못합니다.**

## 확인할 주소

모두 443 포트를 씁니다.

| 주소 | 용도 | Sync 사용 증거 |
|---|---|---|
| `sync-*.obsidian.md` | 동기화 서버 | **강함** |
| `api.obsidian.md` | 계정 로그인, 상업용 라이선스 | 약함 |
| `publish.obsidian.md`, `publish-main.obsidian.md`, `publish-xx.obsidian.md` | 노트를 웹에 게시 | 아님. 단, **별도의 유출 경로** |
| `releases.obsidian.md` | 미리보기 버전 업데이트 등 | 아님 |
| `github.com`, `raw.githubusercontent.com` | 업데이트, 플러그인, 테마 | 아님 |

주소 목록 출처: [Teams 보안 문서](https://obsidian.md/help/teams/security)

공식 문서는 Sync 서버 번호를 01~100으로 안내합니다. 조회 당시에는 10~77번이 모두 응답했고 78~105번은 응답하지 않았습니다. 한 자리 번호는 `01`과 `05`만 확인했습니다. [DNS] 번호는 바뀔 수 있으므로 와일드카드로 잡아야 합니다.

## 사용자를 찾는 방법

1. DNS, 프록시, 방화벽의 TLS SNI 로그에서 아래 패턴을 찾습니다.

   ```regex
   ^sync-\d+\.obsidian\.md$
   ```

2. 출발지 IP를 DHCP나 프록시 인증 기록과 대조해 사용자를 확인합니다.
3. 연결 시간과 업로드량을 봅니다. DNS 조회만으로는 실제 전송 여부를 알 수 없습니다.
4. 해당 PC의 **설정 → Sync**에서 디버그 정보를 복사해 `Host server` 항목을 확인합니다.

### 잘못 판단하기 쉬운 부분

- **Sync 코어 플러그인이 켜져 있는 것은 증거가 아닙니다.** 기본으로 켜져 있습니다. [앱]
- **`api.obsidian.md` 접속만으로는 부족합니다.** 계정이나 상업용 라이선스만 써도 접속합니다. [문서]
- DNS over HTTPS나 VPN을 쓰면 DNS 로그에 남지 않을 수 있습니다.

## 이 방법으로 찾을 수 없는 동기화

| 방식 | 확인 방법 |
|---|---|
| OneDrive, iCloud, Dropbox, Syncthing 등으로 보관함 폴더 동기화 | 보관함 폴더 위치, 해당 서비스의 접속 기록 |
| Git으로 보관함 업로드 | 보관함 안의 `.git` 폴더와 원격 저장소 주소 |
| Remotely Save, Self-hosted LiveSync 등 커뮤니티 플러그인 | 보관함의 `.obsidian/plugins/` 폴더. 접속 주소는 사용자 설정에 따라 다름 |

[Headless Sync](https://obsidian.md/help/sync/headless)는 앱 없이 명령줄로 같은 Sync 서비스를 쓰는 공식 도구입니다. PC에서 npm 패키지 `obsidian-headless`나 `ob` 명령을 찾으면 됩니다. 접속 주소는 직접 확인하지 않았습니다.

## 차단

`sync-*.obsidian.md`와 `publish*.obsidian.md`를 막습니다. 로컬 노트 기능은 계속 쓸 수 있습니다. 위 표의 다른 동기화 방식은 따로 통제해야 합니다.

## 참고 자료

- [Sync 보안과 개인정보](https://obsidian.md/help/sync/security)
- [Teams 보안과 네트워크 주소](https://obsidian.md/help/teams/security)
- [Sync 요금제](https://obsidian.md/help/sync/plans)
- [Headless Sync](https://obsidian.md/help/sync/headless)
- [약관](https://obsidian.md/terms)
- [공식 배포 저장소](https://github.com/obsidianmd/obsidian-releases)
