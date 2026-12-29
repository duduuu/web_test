# Orca · Paseo · herdr 외부 접속 경로와 데이터 유출 가능성 분석

- 조사일: 2026-12-29
- 목적: 사내에서 사용할 때 데이터가 외부로 나갈 수 있는지 확인
- 방법: 공식 저장소 main 브랜치의 소스 정적 분석. 패킷 캡처는 하지 않았다.
- 각 연결 방식의 동작 설명: [외부 연결 방식 설명](agent-tools-connection-methods.md)

| 대상 | 커밋 |
|---|---|
| [stablyai/orca](https://github.com/stablyai/orca) | `d2559e5c` |
| [getpaseo/paseo](https://github.com/getpaseo/paseo) (0.23.0) | `3675cfa` |
| [herdrdev/herdr](https://github.com/herdrdev/herdr) (0.9.5, 터미널판) | `fc0f99a` |
| [herdrdev/herdr-app](https://github.com/herdrdev/herdr-app) (0.1.21) | `51704c8` |
| [herdrdev/herdr-core](https://github.com/herdrdev/herdr-core) (herdr-app의 백엔드) | `5102f7d` |

## 1. 결론

- 세 도구 모두 데이터가 외부로 나갈 수 있는 경로가 있다. 경로의 수와 내용 노출 정도로 본 위험은 **Orca > Paseo > herdr** 순이다.
- **인바운드 방화벽만으로는 막을 수 없다.** relay류는 PC가 먼저 밖으로 443 연결을 걸고, 외부 기기가 그 연결을 타고 들어와 터미널을 조작한다. 아웃바운드 통제가 필요하다.
- relay는 종단간 암호화되지만 메신저 커넥터, 웹훅, 푸시 알림, 아티팩트 공유는 그 암호화 범위 밖이다.

## 2. 접속 경로

"내용 노출"은 중간 서버가 본문을 볼 수 있는지를 뜻한다.

### Orca

| 경로 | 연결 방향 | 내용 노출 | 기본값 |
|---|---|---|---|
| Orca Relay (폰, 다른 PC, 팀원 공유) | 아웃바운드 WebSocket | 없음 (종단간 암호화) | 로그인 후 페어링하면 동작 |
| 직접 연결 (LAN, Tailscale) | **인바운드** TCP 6768 | 없음 (종단간 암호화) | `127.0.0.1`. 네트워크 페어링 시 `0.0.0.0`으로 확대 |
| `orca serve`, SSH, 임시 VM | 양방향 | 직접 연결 | 꺼짐 |
| 웹훅 | 외부 → Orca 클라우드 → PC | **있음** (요청 본문을 클라우드가 보관) | 만들 때만 |
| Slack·Discord·Teams·GitHub·Linear 커넥터 | 아웃바운드 `connector.orca.dev` | **있음** (에이전트 답변 본문) | 연결할 때만 |
| Telegram·Lark 봇 | 아웃바운드, 각 회사로 직접 | 해당 메신저 회사 | 연결할 때만 |
| 아티팩트 공개 링크 | 아웃바운드 `share.onorca.dev` | **있음** | **허용** |

### Paseo

| 경로 | 연결 방향 | 내용 노출 | 기본값 |
|---|---|---|---|
| Paseo relay (자체 서버 지정 가능) | 아웃바운드 `relay.paseo.sh:443` | 없음 (종단간 암호화) | 신규 설치는 꺼짐 |
| 직접 연결 (LAN, Tailscale) | **인바운드** TCP 6767 | 직접 연결 | `127.0.0.1` |
| SSH, Connected hosts | 아웃바운드 | 연결 방식에 따름 | 꺼짐 |
| Cloudflare 터널 | 아웃바운드 후 **인터넷에 공개** | Cloudflare가 볼 수 있음 | 플러그인 내장, 터널은 꺼짐 |
| Tailscale Funnel | 아웃바운드 후 **인터넷에 공개** | 공개 URL에 접속한 사람 | 플러그인 내장, 터널은 꺼짐 |
| Paseo Hub (GitHub·Slack·Discord 등 연동) | 아웃바운드 `hub.paseo.sh` | **있음** (작업 지시와 상태) | 꺼짐 |
| 외부용 MCP 서버 (ChatGPT, Claude 등) | 터널을 통한 인바운드 | 연결한 서비스 | 켜야 동작 |

연결된 클라이언트는 네트워크 터널 기능으로 PC를 거쳐 사내망의 다른 서버에도 접속할 수 있다. 정책이 막는 주소는 링크로컬과 클라우드 메타데이터뿐이다. 이 기능에 필요한 세부 권한은 확인하지 않았다.

### herdr

| 경로 | 연결 방향 | 내용 노출 | 기본값 |
|---|---|---|---|
| SSH로 다른 컴퓨터 연결 | 아웃바운드 (상대 쪽은 sshd 인바운드) | 없음 | 등록할 때만 |
| Tailscale 위의 SSH (전용 기능은 없음) | 아웃바운드 (상대 쪽은 Tailscale을 통한 sshd 인바운드) | 없음 | Tailscale과 SSH 서버를 켰을 때만 |
| `hc machine add --via` (임의 명령) | 지정한 명령에 따름 | 명령에 따름 | 등록할 때만 |
| Herdr Cloud / P2P (iroh) | UDP 전체 인터페이스 + relay | 없음 (종단간 암호화) | **미출시** |

PC에 Tailscale과 SSH 서버가 함께 켜져 있으면 허용된 외부 기기가 herdr 세션까지 조작할 수 있다. herdr 설정으로는 막을 수 없다. 자세한 내용은 [연결 방식 설명](agent-tools-connection-methods.md#herdr와-tailscale)에 있다.

P2P 기능은 `herdr-core` main에만 있고 최신 릴리스 v0.1.23에는 없다. 공식 보안 문서에도 아직 언급이 없으므로 업데이트할 때 다시 확인해야 한다. 이 기능은 네트워크에 가입해야 동작한다.

## 3. 원격 접속과 무관하게 나가는 데이터

| 도구 | 내용 | 기본값 |
|---|---|---|
| Orca | PostHog 사용 통계 (`us.i.posthog.com`) | 신규 설치는 켜짐 |
| herdr-app | 하루 1회 익명 통계 (`telemetry.herdr.dev`). 터미널 내용과 경로는 제외 | 켜짐 |
| herdr (터미널판) | 업데이트와 에이전트 감지 규칙 확인 (`herdr.dev`) | 켜짐 |
| Paseo | 분석용 SDK는 발견되지 않음. 업데이트 확인은 있음 | - |
| Orca 푸시 | 제목 80자, 본문 180자까지 `push.onorca.dev`로 전송 | 폰 등록 시 전체 내용 |
| Paseo 푸시 | 미리보기를 Expo(`exp.host`)로 전송 | 폰 등록 시 |

AI 에이전트(Claude Code, Codex 등)가 코드와 프롬프트를 AI 회사로 보내는 것은 세 도구와 별개이며 따로 검토해야 한다.

## 4. 사내 사용 시 권장 설정

1. **herdr**가 노출이 가장 적다. 로컬 통신은 소켓과 네임드 파이프를 쓰고 원격은 SSH다.
   - herdr-app `settings.json`: `"telemetry": false`, `"updates": "off"`
   - herdr 설정의 `[update]`: `version_check = false`, `manifest_check = false`
2. **Paseo**는 relay, Hub, 터널을 끄고 `127.0.0.1`로만 사용한다. 데몬 비밀번호도 설정한다.
3. **Orca**는 로그인하지 않고, Settings → Artifacts에서 공개 링크 발행을 끈다.
   - 환경 변수: `ORCA_TELEMETRY_DISABLED=1`, `ORCA_MOBILE_PUSH_MODE=disabled`
   - PC 관리 정책(`HKLM\SOFTWARE\Policies\StablyAI\Orca`)은 로그인, 조직, 통계만 통제한다. relay와 아티팩트 차단은 Orca 클라우드의 팀 정책에 있다.
4. **아웃바운드를 차단**한다. 사용자가 설정을 다시 켜도 막힌다.

| 대상 | 차단 도메인 |
|---|---|
| Orca | `*.onorca.dev`, `*.orca.dev`, `us.i.posthog.com` |
| Paseo | `*.paseo.sh`, `exp.host`, `*.trycloudflare.com` |
| herdr | `herdr.dev`, `*.herdr.dev` |
| 공통 | Tailscale, `api.telegram.org`, `open.feishu.cn` |

업데이트 등에 쓰는 GitHub 도메인은 업무 영향이 있어 목록에서 뺐다.

## 5. 한계

- 실제 트래픽은 검증하지 않았다.
- Orca 커넥터 서버는 비공개라 실제 저장 방식과 접근 권한을 코드로 확인할 수 없다. [공식 문서](https://github.com/stablyai/orca/blob/d2559e5c3c0debfbabb6d0014eacc60eb3c43592/docs/site/content/docs/bots/security.mdx)는 웹훅 본문을 최대 7일, PC가 꺼져 있을 때의 요청을 최대 하루 보관한다고 설명한다.
- Paseo 플러그인과 herdr mod는 사용자 권한으로 실행되므로 설치할 때마다 따로 검토해야 한다.
- main 브랜치 기준이라 설치된 릴리스와 다를 수 있다.

## 6. 코드 근거

**Orca**

- [수신 주소 결정](https://github.com/stablyai/orca/blob/d2559e5c3c0debfbabb6d0014eacc60eb3c43592/src/main/runtime/rpc/server/websocket-listener.ts#L211)
- [통계 기본값](https://github.com/stablyai/orca/blob/d2559e5c3c0debfbabb6d0014eacc60eb3c43592/src/main/persistence/loading-store/profile-loading/loaded-cohort-migrations.ts#L323)
- [아티팩트 공유 기본값](https://github.com/stablyai/orca/blob/d2559e5c3c0debfbabb6d0014eacc60eb3c43592/src/shared/settings/default-global-settings.ts#L173)
- [커넥터로 보내는 답변](https://github.com/stablyai/orca/blob/d2559e5c3c0debfbabb6d0014eacc60eb3c43592/src/main/connector-cloud/connector-event-wire.ts#L100)
- [웹훅 저장 형식](https://github.com/stablyai/orca/blob/d2559e5c3c0debfbabb6d0014eacc60eb3c43592/cloud/packages/connector-contract/src/webhook-envelope.ts#L23)
- [푸시 내용](https://github.com/stablyai/orca/blob/d2559e5c3c0debfbabb6d0014eacc60eb3c43592/src/shared/notifications/mobile-push-alert.ts#L86)
- [팀 정책 항목](https://github.com/stablyai/orca/blob/d2559e5c3c0debfbabb6d0014eacc60eb3c43592/src/shared/orca-profiles/orca-cloud-team-policy.ts#L13)

**Paseo**

- [relay 기본값](https://github.com/getpaseo/paseo/blob/3675cfa7eaf906e24e0b03ee1589ec9d91e6f671/packages/server/src/server/persisted-config.ts#L515)
- [푸시 전송](https://github.com/getpaseo/paseo/blob/3675cfa7eaf906e24e0b03ee1589ec9d91e6f671/packages/server/src/server/push/push-service.ts#L25)
- [Cloudflare 터널 실행](https://github.com/getpaseo/paseo/blob/3675cfa7eaf906e24e0b03ee1589ec9d91e6f671/plugins/cloudflared-tunnel/server/cloudflared.ts#L104)
- [네트워크 터널 차단 목록](https://github.com/getpaseo/paseo/blob/3675cfa7eaf906e24e0b03ee1589ec9d91e6f671/packages/server/src/server/network-tunnel/internal/destination-policy.ts#L134)
- [공식 보안 문서](https://github.com/getpaseo/paseo/blob/3675cfa7eaf906e24e0b03ee1589ec9d91e6f671/SECURITY.md)

**herdr**

- [Herdr Cloud와 relay 주소](https://github.com/herdrdev/herdr-core/blob/5102f7d2bb536746302cafc9976be6b1003f37a3/crates/herdr-core/src/network.rs#L46)
- [P2P 수신 주소](https://github.com/herdrdev/herdr-core/blob/5102f7d2bb536746302cafc9976be6b1003f37a3/crates/herdr-core/src/network/net.rs#L426)
- [herdr-app 통계](https://github.com/herdrdev/herdr-app/blob/51704c84ae953579165ea68210111b4cdb20f0fd/src/telemetry.rs#L28)
- [herdr 업데이트 확인 기본값](https://github.com/herdrdev/herdr/blob/fc0f99a5c54e40e60270c4f91c20ebaef03bb924/src/config/model.rs#L43)
