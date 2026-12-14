// 부모 환경에는 인증값과 저장소 경로가 있으므로 실행에 필요한 이름만 넘긴다.
const ALLOWED = ["PATH", "HOME", "USER", "LOGNAME", "SHELL", "LANG", "LC_ALL", "LC_CTYPE", "TERM", "TMPDIR", "__CF_USER_TEXT_ENCODING", "PLAYWRIGHT_BROWSERS_PATH"];

/** 에이전트와, 에이전트가 쓴 코드를 실행하는 채점에 넘길 환경 변수. */
export function childEnv(): NodeJS.ProcessEnv {
  return Object.fromEntries(Object.entries(process.env).filter(([name]) => ALLOWED.includes(name)));
}
