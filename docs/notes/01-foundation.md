# 01. Foundation

## What it does

Gives the project a web app, an API that starts only when it is set up correctly, and checks that run on every push.

## How a request moves through the API

1. `pino-http` gives the request an id and logs it, hiding cookies and login headers.
2. `helmet` adds security headers.
3. `cors` lets only our web app read responses from a browser.
4. `express.json` reads the body and refuses anything over 100 KB.
5. The route answers. If anything throws, `errorHandler` sends one fixed error shape.

## Why it is built this way

- **`createApp` is separate from `server.ts`.** Tests build the app without a port or a database.
- **Settings are checked at startup.** A missing variable stops the server at once and is named, without printing its value.
- **Two health addresses.** `/health/live` says the process runs. `/health/ready` says it can do real work. If only one existed, a short database outage could make the host restart a healthy server.
- **Graceful shutdown.** On a deploy, open requests finish before the database closes.

## How it can fail

| Failure                     | What happens                                               |
| --------------------------- | ---------------------------------------------------------- |
| Database down at start      | The server logs the reason and exits                       |
| Database lost while running | `/health/ready` returns 503, and queries fail at once      |
| Unknown bug in a route      | The user sees a plain message, and the log has the details |

## Interview questions

1. Why are liveness and readiness separate checks?
2. CORS blocks other websites in a browser. Why is it not a replacement for login?
3. Why does the error handler hide the real message for unknown errors?
4. What breaks if the server stops immediately when it receives SIGTERM?
5. What does a monorepo give you here, and when would you split it?
