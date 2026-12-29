# 호스트 연결

## 요구 사항

Node.js 22 이상, `npx`를 포함한 npm, 로컬 stdio MCP 서버를 실행할 수 있는 AI 코딩 호스트가 필요하다.

앱 폴더에서 터미널을 열고 사용하는 호스트의 절차를 따른다. 각 명령은 `comins`라는 이름으로 서버를 등록한다. 호스트가 연결할 때 서버를 실행한다.

## 호스트별 등록과 수동 설정

### Claude Code

```sh
claude mcp add --transport stdio comins -- npx -y comins-mcp
claude mcp list
```

기본 등록 범위는 현재 프로젝트다. 목록에서 `comins`를 찾는다. 같은 프로젝트에서 Claude Code를 열고 `/mcp`로 연결을 확인한다.

수동으로 프로젝트에 설정하려면 프로젝트 루트의 `.mcp.json`에 항목을 추가하고, 호스트가 묻는 경우 승인한다.

```json
{
  "mcpServers": {
    "comins": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "comins-mcp"]
    }
  }
}
```

공식 문서: [Claude Code MCP 문서](https://code.claude.com/docs/en/mcp)

### Codex

```sh
codex mcp add comins -- npx -y comins-mcp
codex mcp list
```

목록에서 `comins`가 등록됐는지 확인한다. 새 Codex 세션을 열고 `/mcp`에서 서버와 도구를 확인한다.

수동 설정은 `~/.codex/config.toml` 또는 신뢰한 프로젝트의 `.codex/config.toml`에 다음 항목을 추가한다.

```toml
[mcp_servers.comins]
command = "npx"
args = ["-y", "comins-mcp"]
```

공식 문서: [Codex MCP 문서](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)

### OpenCode 2.x

```sh
opencode mcp add comins -- npx -y comins-mcp
opencode mcp list
```

같은 프로젝트에서 목록 명령을 실행해 `comins`와 연결 상태를 확인한다.

수동 설정은 프로젝트의 `opencode.json` 또는 `opencode.jsonc`에 항목을 추가한다. OpenCode 1.x의 설정 형식은 전환 가이드를 참고한다.

```json
{
  "mcp": {
    "servers": {
      "comins": {
        "type": "local",
        "command": ["npx", "-y", "comins-mcp"]
      }
    }
  }
}
```

공식 문서: [OpenCode MCP 문서](https://opencode.ai/docs/mcp-servers#local) · [OpenCode 전환 가이드](https://opencode.ai/docs/migrate-v1/#mcp-servers)

## 설정 범위와 기존 파일 병합

- **Claude Code:** 기본 CLI 등록 범위는 현재 프로젝트다. 수동 프로젝트 설정은 프로젝트 루트의 `.mcp.json`을 사용하며 호스트가 묻는 경우 승인한다.
- **Codex:** 수동 설정은 `~/.codex/config.toml` 또는 신뢰한 프로젝트의 `.codex/config.toml`에 둔다.
- **OpenCode 2.x:** 수동 설정은 프로젝트의 `opencode.json` 또는 `opencode.jsonc`에 둔다.

기존 설정 파일에는 `comins` 항목을 합친다. 어느 호스트에서든 첫 도구 호출이 성공하면 서버가 응답하는 것을 확인할 수 있다.

## Windows

호스트가 `npx`를 찾지 못하면 호스트의 `PATH`에 추가하거나 절대 경로를 설정한다. WSL 밖의 Windows에서 호스트가 `npx`를 직접 실행하지 못하면 `cmd.exe`와 인자 `["/c", "npx", "-y", "comins-mcp"]`를 사용한다. OpenCode 2.x에서는 `"command": ["cmd.exe", "/c", "npx", "-y", "comins-mcp"]`로 설정한다.

## 서버 버전 고정과 업데이트

예시처럼 서버 버전을 생략하면 `npx`가 프로젝트에 이미 설치된 버전을 쓸 수 있다. 최신 릴리스를 쓰려면 `comins-mcp@latest`를, 여러 환경에서 같은 버전을 쓰려면 `comins-mcp@0.2.2`처럼 공개된 버전을 적는다. README의 빠른 시작에는 서버 0.2.3 이상이 필요하다. 0.2.2에는 Table 0.2.7 자료가 없다. 이 값은 서버 버전이고, `comins_resolve`에 넘기는 버전은 앱에 설치된 라이브러리의 버전이다.

고정한 서버를 업데이트하려면 호스트 설정의 버전을 바꾼다. 호스트를 다시 연 뒤 연결을 확인하고 앱의 버전으로 첫 조회를 다시 실행한다.

문서 묶음은 서버 패키지와 함께 배포된다. npm에는 배포 패키지의 README가 표시되므로 저장소의 README 수정은 다음 배포 때 반영된다. [npm 패키지 README 문서](https://docs.npmjs.com/about-package-readme-files/)
