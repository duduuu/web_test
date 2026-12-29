# Orca · Paseo · herdr 외부 연결 방식 설명

- 작성일: 2026-12-29
- 근거: 공식 저장소 main 브랜치의 소스와 공식 문서. 실제 트래픽은 확인하지 않았다.
- 유출 가능성과 권장 설정은 [외부 접속 경로와 데이터 유출 가능성 분석](agent-tools-remote-access.md)에 있다.

## 1. 연결 방식 5가지

| 방식 | 동작 | PC에 열린 포트 |
|---|---|---|
| ① 직접 연결 | 외부 기기가 PC의 주소와 포트로 바로 접속 | 필요 |
| ② 중계(relay) | PC와 외부 기기가 각각 중계 서버로 접속하고 서버가 둘을 이어 줌 | 불필요 |
| ③ 터널 | PC가 외부 업체로 연결을 걸고, 업체가 만든 공개 주소로 들어온 요청을 PC로 전달 | 불필요 |
| ④ 우편함(웹훅, 커넥터) | 클라우드가 이벤트를 받아 두고 PC가 가져감 | 불필요 |
| ⑤ 원격 컴퓨터로 접속 | 내 PC가 다른 컴퓨터(SSH 서버, VM)에 접속해 그곳에서 작업 | 상대 쪽만 필요 |

②~④는 PC가 먼저 밖으로 연결하므로 인바운드 방화벽만으로는 막을 수 없다.

## 2. 한눈에 보기

| 도구 | 기능 | 방식 | 주소·포트 |
|---|---|---|---|
| Orca | Orca Relay | ② | `login.onorca.dev`, `relay.onorca.dev`, `*.relay.onorca.dev` (443) |
| Orca | `orca serve`, PC 공유 | ① | TCP 6768 |
| Orca | 웹훅, Slack·Discord·Teams·GitHub·Linear | ④ | `connector.orca.dev` (443) |
| Orca | Telegram | ④ (Orca 클라우드 없음) | `api.telegram.org` (443) |
| Orca | 임시 VM | ⑤ | 선택한 VM 업체 |
| Orca | SSH | ⑤ | 상대 서버의 SSH 포트 |
| Orca | 아티팩트 (업로드) | - | `share.onorca.dev` (443) |
| Paseo | Paseo relay | ② | `relay.paseo.sh:443` 또는 자체 서버 |
| Paseo | 직접 연결 | ① | TCP 6767 |
| Paseo | Cloudflare 터널 | ③ | `*.trycloudflare.com` |
| Paseo | Tailscale Funnel | ③ | `*.ts.net` (443, 8443, 10000) |
| Paseo | 외부용 MCP 서버 | ① 또는 ③ | `/mcp` |
| Paseo | Hub | ④ | `hub.paseo.sh` 또는 자체 서버 |
| Paseo | SSH, Connected hosts | ⑤ | 상대 데몬 주소 |
| herdr | SSH, `--via` | ⑤ | 상대 서버 또는 지정한 명령 |
| herdr | Tailscale 위의 SSH | ⑤ | 상대의 Tailscale 주소, SSH 포트 |
| herdr | Herdr Cloud / P2P (미출시) | ①+② | `cloud.herdr.dev`, `relay-eu1.herdr.dev`, `relay-us1.herdr.dev` |

## 3. Orca

### Orca Relay

```mermaid
sequenceDiagram
    participant PC
    participant L as login.onorca.dev
    participant D as relay.onorca.dev
    participant C as 중계 서버 (*.relay.onorca.dev)
    participant P as 폰
    PC->>L: 로그인 계정으로 relay 토큰 요청
    PC->>D: 중계 서버 배정 요청
    PC->>C: WebSocket 연결 유지
    P->>C: WebSocket 연결
    P-->>PC: 종단간 암호화된 화면과 입력 (중계 서버 경유)
```

- PC가 Orca 계정에 로그인되어 있어야 한다.
- 중계 서버는 내용을 풀 수 없지만 IP, 시간, 데이터 크기는 볼 수 있다.

### `orca serve`와 PC 공유

- 창 없이 Orca를 서버로 실행하는 명령이다. 출력된 페어링 링크로 다른 PC, 폰, 브라우저가 접속한다.
- 기본으로 localhost, LAN, Tailscale 주소에서 온 접속을 받는다. `--allow-public`을 쓰거나, 공개 주소를 `--pairing-address`로 지정하거나, 예전에 페어링한 기기가 있으면 공개 주소도 받을 수 있다. `--refuse-public`은 이를 막는다.
- `--bind 127.0.0.1`을 주면 그 PC 안에서만 접속된다.
- 데스크톱 앱의 **Settings → Remote hosts → Share this computer**도 같은 원리다.

### 웹훅

외부 프로그램이 URL을 호출하면 내 PC의 봇이 자동화를 시작하는 기능이다.

```mermaid
sequenceDiagram
    participant S as 배포 도구 등
    participant O as Orca 클라우드
    participant PC
    S->>O: POST …/hooks/wh_xxxx/(비밀키)
    O->>O: 본문 저장
    O-->>PC: 새 요청이 있다는 신호
    PC->>O: 내용 가져오기
    PC->>PC: 봇 자동화 실행
```

- 키는 URL에 넣거나 `Authorization: Bearer` 헤더로 보낸다.
- 공식 문서 기준으로 웹훅 본문은 **최대 7일** 보관된다. PC가 꺼져 있으면 요청은 최대 하루 대기한다.
- URL을 아는 사람은 누구나 자동화를 시작할 수 있다. 서명 비밀값을 추가하고, 유출되면 키를 교체한다.

### 메신저 커넥터

- **Slack·Discord·Teams·GitHub·Linear**: 웹훅처럼 Orca 클라우드를 거친다. 에이전트의 답변도 같은 경로로 나간다.
- **Telegram**: PC가 Telegram 서버에 새 메시지를 직접 물어본다(long polling). 대화는 Orca 클라우드를 거치지 않는다.

### 임시 VM (Cloud VM, per-workspace environment)

작업마다 새 컴퓨터를 만들어 쓰고 끝나면 지우는 기능이다.

1. 프로젝트의 `orca.yaml`에 `environmentRecipes`로 생성·중지·재개·삭제 스크립트를 등록한다.
2. 작업을 만들면 Orca가 생성 스크립트를 실행한다.
3. 스크립트가 `orca serve` 페어링 코드나 SSH 접속 정보를 돌려준다.
4. Orca가 그 정보로 접속하고, 에이전트는 VM 안에서 동작한다.

Orca는 VM을 제공하지 않는다. Vercel Sandbox, Fly, Modal, SSH 서버, 로컬 Docker 등 사용자가 가진 환경을 쓴다. 외부 업체를 쓰면 **소스코드와 에이전트 로그인 정보가 그 업체의 VM에 놓인다.**

### SSH

내 PC가 서버로 접속하고 서버에 Orca 실행부를 설치한다. 실행부는 서버의 `127.0.0.1`에만 열리고 통신은 SSH 안으로 지나간다.

### 아티팩트

접속 방식이 아니라 업로드다. 파일을 `share.onorca.dev`에 올려 공개 링크를 만든다.

## 4. Paseo

### Paseo relay

- PC가 `relay.paseo.sh:443`에 연결을 유지하고 외부 기기가 같은 서버로 접속한다. 신규 설치에서는 꺼져 있다.
- QR 코드나 페어링 링크에 PC의 공개키가 들어 있고, 이 키로 종단간 암호화한다. 데몬 비밀번호나 접근 제어가 없으면 링크만으로 접속할 수 있으므로 비밀번호처럼 다뤄야 한다.
- `daemon.relay.endpoint`로 자체 relay 서버를 지정할 수 있다.

### 직접 연결

기본은 `127.0.0.1:6767`이라 PC 안에서만 접속된다. 설정에서 Tailscale을 켜면 Tailscale 주소로도 접속을 받는다.

### Cloudflare 터널과 Tailscale Funnel

- **Cloudflare 터널**: `cloudflared tunnel --url`을 실행해 `https://임의이름.trycloudflare.com` 주소를 만들고 PC의 지정한 포트로 연결한다.
- **Tailscale Funnel**: `tailscale funnel`을 실행해 `*.ts.net` 주소로 공개한다. 일반 Tailscale은 허용된 기기끼리만 통하지만 Funnel은 인터넷 전체에 공개된다.
- 두 방식 모두 접속 자체는 누구나 가능하므로 연결된 서비스에 인증이 있어야 한다.

### 외부용 MCP 서버

- Claude, ChatGPT 같은 외부 앱이 Paseo를 도구로 쓰게 한다. 기본은 꺼져 있다.
- 클라우드 앱을 연결하려면 터널이나 직접 지정한 URL이 필요하다. 터널에는 `/mcp`와 OAuth 경로만 공개되고 Bearer 토큰이나 OAuth 중 하나를 켜야 한다.
- 권한은 Read-only, Orchestrate, Full 중에서 고른다.

### Paseo Hub

- GitHub, Slack, Discord, Linear, 웹훅, 일정 등의 이벤트로 PC의 에이전트를 실행한다. PC가 Hub로 직접 연결하며 relay는 쓰지 않는다.
- 연결만으로는 에이전트를 실행할 수 없다. PC에서 `hub.execute` 권한을 따로 허용해야 하고, 이 권한은 데몬 전체에 적용된다.

### SSH와 Connected hosts

- **SSH**: Paseo 앱이나 CLI가 원격 컴퓨터에서 이미 실행 중인 데몬에 SSH로 접속한다.
- **Connected hosts**: 데몬끼리 연결해 다른 컴퓨터에 작업을 맡긴다. 직접 주소, SSH, relay를 쓸 수 있다.

## 5. herdr

- **SSH**: 릴리스 버전의 기본 원격 방법이다. 시스템의 `ssh`를 실행하므로 herdr 회사 서버를 거치지 않는다.
- **Tailscale 위의 SSH**: 아래 [herdr와 Tailscale](#herdr와-tailscale) 참고.
- **`hc machine add --via`**: SSH 대신 쓸 연결 명령을 직접 지정한다. `wsl.exe`나 `fly ssh console` 등을 쓸 수 있고, 안전성은 지정한 명령에 달려 있다.
- **Herdr Cloud / P2P**: `cloud.herdr.dev`에서 기기를 등록하고 기기끼리 QUIC(UDP)으로 직접 연결한다. 직접 연결이 안 되면 relay를 쓴다. 자체 relay도 지정할 수 있다. `herdr-core` main에만 있고 v0.1.23에는 없다.

### herdr와 Tailscale

herdr에는 Tailscale 전용 기능이 없다. 대신 SSH 주소 자리에 상대 PC의 Tailscale 주소를 넣어 함께 쓸 수 있다.

```bash
herdr --remote user@100.x.y.z                 # 터미널판
hc machine add user@100.x.y.z --name mypc     # herdr-app (herdr-core)
```

| 도구 | Tailscale과의 관계 |
|---|---|
| Orca | 자기 포트(6768)를 열고, 페어링할 때 Tailscale 주소를 고를 수 있음 |
| Paseo | 자기 포트(6767)를 Tailscale 주소로 여는 설정이 있고 Funnel 플러그인도 내장 |
| herdr | 네트워크 포트를 열지 않음. SSH 접속이 Tailscale 위로 지나감 |

- herdr는 이를 평범한 SSH 접속으로 다룬다. 접속받는 쪽에는 SSH 서버(또는 Tailscale SSH)가 켜져 있어야 한다.
- 터미널판은 Tailscale SSH가 추가 인증을 요구하면 로그인 주소를 보여 준다.
- 미출시 P2P 기능은 Tailscale 주소를 알아보고 우선 시도하지만 Tailscale이 필수는 아니다.
- herdr를 설치했다고 Tailscale 경로가 생기지는 않는다. 다만 PC에 Tailscale과 SSH 서버가 함께 켜져 있으면 허용된 외부 기기가 SSH로 들어와 herdr 세션까지 조작할 수 있다. herdr 설정으로는 막을 수 없으므로 Tailscale이나 SSH 서버를 통제해야 한다.
- 통신은 WireGuard와 SSH로 이중 암호화된다. 직접 연결이 안 되면 Tailscale 중계 서버(DERP)를 거치지만 그 서버는 내용을 볼 수 없다.

## 6. 사내 기준 위험도

| 위험 | 방식 | 이유 |
|---|---|---|
| 높음 | 웹훅, 커넥터, Hub, 아티팩트, 외부 VM | 회사 데이터를 외부 서버가 읽을 수 있음 |
| 높음 | Cloudflare 터널, Tailscale Funnel | PC의 서비스가 인터넷에 공개됨 |
| 중간 | relay, Tailscale (herdr의 SSH 포함) | 내용은 암호화되지만 외부에서 사내 PC를 조작할 수 있음 |
| 낮음 | 사내 LAN 직접 연결, 사내 서버로 SSH | 통신이 회사망 안에서 끝남 |

자체 서버로 운영하는 relay나 Hub, 로컬 Docker VM은 위 표보다 위험이 낮아질 수 있으며 구성별로 따로 검토해야 한다.

## 7. 참고한 문서와 코드

**Orca**

- [실행 방식 비교와 Cloud VM](https://github.com/stablyai/orca/blob/d2559e5c3c0debfbabb6d0014eacc60eb3c43592/docs/site/content/docs/ways-to-run.mdx)
- [봇 보안과 데이터 보관 기간](https://github.com/stablyai/orca/blob/d2559e5c3c0debfbabb6d0014eacc60eb3c43592/docs/site/content/docs/bots/security.mdx)
- [커넥터와 웹훅](https://github.com/stablyai/orca/blob/d2559e5c3c0debfbabb6d0014eacc60eb3c43592/docs/site/content/docs/bots/connectors.mdx)
- [모바일과 Relay 방화벽 주소](https://github.com/stablyai/orca/blob/d2559e5c3c0debfbabb6d0014eacc60eb3c43592/docs/site/content/docs/mobile.mdx)
- [`orca serve` 옵션](https://github.com/stablyai/orca/blob/d2559e5c3c0debfbabb6d0014eacc60eb3c43592/src/cli/specs/serve.ts)
- [웹훅 URL 형식](https://github.com/stablyai/orca/blob/d2559e5c3c0debfbabb6d0014eacc60eb3c43592/cloud/packages/connector-contract/src/webhook-names.ts)

**Paseo**

- [원격 접속](https://github.com/getpaseo/paseo/blob/3675cfa7eaf906e24e0b03ee1589ec9d91e6f671/public-docs/server/remote-access.md)
- [외부용 MCP 서버](https://github.com/getpaseo/paseo/blob/3675cfa7eaf906e24e0b03ee1589ec9d91e6f671/public-docs/mcp.md)
- [Hub 연결과 권한](https://github.com/getpaseo/paseo/blob/3675cfa7eaf906e24e0b03ee1589ec9d91e6f671/public-docs/hub/daemons.md)
- [Cloudflare 터널](https://github.com/getpaseo/paseo/blob/3675cfa7eaf906e24e0b03ee1589ec9d91e6f671/plugins/cloudflared-tunnel/server/cloudflared.ts)
- [Tailscale Funnel](https://github.com/getpaseo/paseo/blob/3675cfa7eaf906e24e0b03ee1589ec9d91e6f671/plugins/tailscale-funnel/server/tailscale.ts)

**herdr**

- [Tailscale SSH 인증 안내 처리](https://github.com/herdrdev/herdr/blob/fc0f99a5c54e40e60270c4f91c20ebaef03bb924/tests/remote_attach.rs#L13)
- [P2P의 Tailscale 주소 우선 처리](https://github.com/herdrdev/herdr-core/blob/5102f7d2bb536746302cafc9976be6b1003f37a3/crates/herdr-core/src/network.rs#L645)
- [SSH와 `--via`](https://github.com/herdrdev/herdr-core/blob/5102f7d2bb536746302cafc9976be6b1003f37a3/docs/machines.md)
- [Herdr Cloud와 P2P](https://github.com/herdrdev/herdr-core/blob/5102f7d2bb536746302cafc9976be6b1003f37a3/crates/herdr-core/src/network.rs)
