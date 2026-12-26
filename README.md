# Hands

A self-hosted web app for running coding agents and automations from one place.

Hands is based on [OpenHands Agent Canvas](https://github.com/OpenHands/OpenHands). Its packages and commands still use the Agent Canvas and OpenHands names.

## What it does

- **Runs coding agents.** Use the built-in Hands agent, or connect Claude Code, Codex, Gemini CLI, Pi, OpenCode, or another agent that supports the Agent Client Protocol (ACP). See [Using ACP agents](./docs/ACP_AGENTS.md).
- **Switches between backends.** Connect one UI to agent servers on your laptop, in Docker, or on a remote machine.
- **Automates work.** Start agents on a schedule or in response to webhooks.
- **Uses the model you choose.** Configure your LLM provider in the app.

## Quickstart

> [!WARNING]
> This runs the agent directly on your machine, with full access to your files. To limit what it can reach, [run it in Docker](#run-in-docker).

You need:

- [Node.js](https://nodejs.org/) 24 or later
- npm 11.10 or later (the repository pins 11.12.1)
- [`uv`](https://docs.astral.sh/uv/getting-started/installation/), which downloads and runs the Python backends

Then clone the repository and start the app:

```sh
git clone https://github.com/mraahul2000-cpu/Hand.git
cd Hand
npm ci
npm run dev
```

The first start can take several minutes while `uv` downloads the backends. When the terminal shows `Main UI: http://localhost:8000/`, open [http://localhost:8000](http://localhost:8000), then choose an agent and set up your LLM provider.

These commands work on macOS, Linux, and Windows.

## Run in Docker

In Docker, the agent can only reach the project folder you mount. Create a `projects` folder in your home directory first, and put the projects you want the agent to work on inside it.

Build the image from this repository, then start it:

```sh
npm run build:docker
docker run -it --rm -p 127.0.0.1:8000:8000 -e AGENT_CANVAS_ALLOW_LAN_SESSION_KEY=true -v hand-state:/home/openhands/.openhands -v "$HOME/projects:/projects" agent-canvas:local
```

When the logs show `All services started`, open [http://localhost:8000/canvas](http://localhost:8000/canvas). Settings and conversations are kept in the `hand-state` volume.

To skip the build, you can run the image published by OpenHands. It does not include changes made in this repository:

```sh
docker run -it --rm -p 127.0.0.1:8000:8000 -e AGENT_CANVAS_ALLOW_LAN_SESSION_KEY=true -v hand-state:/home/openhands/.openhands -v "$HOME/projects:/projects" ghcr.io/openhands/agent-canvas:1.60.0 # x-release-please-version
```

- **Network access:** `AGENT_CANVAS_ALLOW_LAN_SESSION_KEY=true` is only safe while the port is published on `127.0.0.1`. Remove it before exposing the app to a network, and follow the [self-hosting guide](./docs/SELF_HOSTING.md).
- **Linux permissions:** the container runs as uid 10001, which needs read and write access to your `projects` folder.
- **Windows:** [README.windows.md](./README.windows.md) covers installing the published OpenHands builds with PowerShell.

## One container per conversation

On macOS, Linux, or WSL 2, with Docker running, you can give each new conversation its own container:

```sh
OH_CONVERSATION_RUNTIME=docker npm run dev
```

Conversations that use the same workspace folder still share its files.

## Configuration

Settings are read from environment variables or a `.env` file in the project root. [`.env.sample`](./.env.sample) lists the available options. Common ones:

| Variable              | Purpose                                                                       |
| --------------------- | ----------------------------------------------------------------------------- |
| `PORT`                | Port for the app. Defaults to `8000`.                                         |
| `OH_BIND_HOST`        | Address to listen on. Defaults to `127.0.0.1`, so only your machine can connect. |
| `OH_ALLOWED_HOSTS`    | Public hostnames to accept when using a tunnel or reverse proxy.              |
| `VITE_DO_NOT_TRACK=1` | Turns off telemetry, which otherwise uses the OpenHands project's defaults.   |

Version pins and default ports are in [`config/defaults.json`](./config/defaults.json).

## Development

| Command                | What it does                                      |
| ---------------------- | ------------------------------------------------- |
| `npm run dev`          | Starts the full app with live reload              |
| `npm run dev:minimal`  | Starts without the automation service (port 3001) |
| `npm run dev:frontend` | Starts only the UI, for a backend already running |
| `npm run dev:mock`     | Starts only the UI, with mock data                |
| `npm run lint`         | Checks types, lint rules, and formatting          |
| `npm test`             | Runs the unit tests                               |
| `npm run build`        | Builds the app                                    |
| `npm run build:lib`    | Builds the component library                      |
| `npm run desktop`      | Builds and opens the desktop app                  |

The main folders:

| Folder               | Contents                                                |
| -------------------- | ------------------------------------------------------- |
| `src/`               | React and TypeScript frontend                           |
| `scripts/`           | Launchers, local proxy, and build tools                 |
| `config/`            | Shared versions, ports, and defaults                    |
| `electron/`          | Desktop app                                             |
| `docker/`, `helm/`   | Container image and Kubernetes chart                    |
| `__tests__/`, `tests/` | Unit tests and end-to-end tests                       |

The agent server and automation service are separate OpenHands projects: [software-agent-sdk](https://github.com/OpenHands/software-agent-sdk) and [automation](https://github.com/OpenHands/automation).

## Documentation

- [Development guide](./docs/DEVELOPMENT.md)
- [Architecture](./docs/architecture.md)
- [Self-hosting guide](./docs/SELF_HOSTING.md)
- [All documentation](./docs/README.md)

Report problems in this repository's [issues](https://github.com/mraahul2000-cpu/Hand/issues).
