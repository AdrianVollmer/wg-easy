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
