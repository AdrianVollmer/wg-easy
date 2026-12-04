# Build and check the wg-easy image. Uses podman when available, else docker.
# Override on the command line, e.g. `just image=registry.example.org/wg-easy tag=dev build`

engine := `command -v podman >/dev/null 2>&1 && echo podman || echo docker`
image := "wg-easy-cyber"
tag := "15"

# List recipes
default:
    @just --list

# Build the container image
build:
    {{ engine }} build --pull -t {{ image }}:{{ tag }} -f Dockerfile .

# Run the image locally with the settings from docker-compose.yml
run: build
    {{ engine }} run --rm -it --name {{ image }} \
        -p 51820:51820/udp -p 51821:51821/tcp \
        -v wg-easy-cyber-data:/etc/wireguard \
        -v /lib/modules:/lib/modules:ro \
        --cap-add NET_ADMIN --cap-add SYS_MODULE --cap-add NET_RAW \
        --sysctl net.ipv4.ip_forward=1 \
        --sysctl net.ipv4.conf.all.src_valid_mark=1 \
        -e INSECURE=true \
        {{ image }}:{{ tag }}

# Save the image as a tarball, e.g. to copy it to another host
save: build
    {{ engine }} save -o {{ image }}-{{ tag }}.tar {{ image }}:{{ tag }}

# Lint, typecheck and run unit tests
check:
    cd src && pnpm install --frozen-lockfile && pnpm lint && pnpm format:check && pnpm typecheck && pnpm test:unit

# Run a dev server seeded with the mockup peers (stubs wg/iptables, state in dev/demo/data)
demo port="51821" username="admin" password="demo-password":
    #!/usr/bin/env bash
    set -euo pipefail
    data="$PWD/dev/demo/data"
    rm -rf "$data"
    mkdir -p "$data"

    export NODE_USE_ENV_PROXY=1 COREPACK_ENABLE_DOWNLOAD_PROMPT=0 PATH="$PWD/dev/demo/bin:$PATH" WG_CONFIG_DIR="$data" \
        PORT={{ port }} INSECURE=true DISABLE_VERSION_CHECK=true INIT_ENABLED=true \
        INIT_USERNAME={{ username }} INIT_PASSWORD={{ password }} \
        INIT_HOST=vpn.example.org INIT_PORT=51820
    cd src
    [ -x node_modules/.bin/nuxt ] || pnpm install --frozen-lockfile
    # Own session so nuxt and its workers can be stopped as a group
    setsid node_modules/.bin/nuxt dev --host 0.0.0.0 --port {{ port }} &
    server=$!
    trap 'kill -- -"$server" 2>/dev/null' EXIT INT TERM
    node_modules/.bin/tsx ../dev/demo/seed.mts "http://127.0.0.1:{{ port }}" {{ username }} {{ password }}
    echo "demo ready on port {{ port }}, login {{ username }} / {{ password }}"
    wait

# Run `just demo` in a Node 24 container; node_modules lives in a volume, not the host tree
demo-container port="51821":
    {{ engine }} build -q -t wg-easy-demo -f dev/demo/Containerfile dev/demo
    {{ engine }} run --rm -it -p {{ port }}:{{ port }} \
        -v "{{ justfile_directory() }}:/app" -v wg-easy-demo-node-modules:/app/src/node_modules \
        wg-easy-demo just demo {{ port }}
