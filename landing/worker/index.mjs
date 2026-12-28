// Workers 는 진입 파일에서 함수와 처리기만 내보낼 수 있어 내용은 signup.mjs 에 둔다.
import { handle, purge } from './signup.mjs';

export default {
  fetch: (req, env, ctx) => handle(req, env, ctx),
  scheduled: (_event, env) => purge(env),
};
