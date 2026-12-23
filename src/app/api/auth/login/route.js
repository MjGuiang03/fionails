import { handle, ok, fail, readJson } from "@/lib/api-response";
import { checkLogin, createSessionCookie } from "@/lib/auth";
import { EVERYONE, clientKey, createLimiter } from "@/lib/rate-limit";

const WINDOW_MS = 15 * 60 * 1000;
// 5 wrong tries per client address (when it is known, see clientKey), and 20 wrong tries from
// everyone together, per 15 minutes. The second limit holds even if someone fakes a new address
// for every try: at 20 guesses per 15 minutes, guessing a 6-digit password takes years. While it is
// reached, the login waits for everyone (the nail tech too); sessions already logged in keep working.
const perClient = createLimiter({ name: "login-client", max: 5, windowMs: WINDOW_MS });
const overall = createLimiter({ name: "login-all", max: 20, windowMs: WINDOW_MS });

const waitMessage = (minutes) => `Too many tries. Wait ${minutes} minute${minutes === 1 ? "" : "s"}, then try again.`;

export const POST = handle("api/auth/login", async (request) => {
  const key = clientKey(request);
  if (await overall.isBlocked(EVERYONE)) return fail(429, waitMessage(await overall.minutesLeft(EVERYONE)));
  if (key && (await perClient.isBlocked(key))) return fail(429, waitMessage(await perClient.minutesLeft(key)));

  const { email, password } = await readJson(request, 4 * 1024);
  if (!(await checkLogin(email, password))) {
    await Promise.all([key && perClient.hit(key), overall.hit(EVERYONE)]);
    return fail(401, "That email or password is not right.");
  }

  if (key) await perClient.reset(key);
  const response = ok({ ok: true });
  response.cookies.set(await createSessionCookie());
  return response;
});
