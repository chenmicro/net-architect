# Work container reached over SSH: Node, Python, headless Chromium.
# Debian's chromium package is used (not Google Chrome) because it is
# built for both amd64 and arm64.
FROM node:22-bookworm-slim

# Image version: bump it with every change to this folder, and set the same
# tag on "image:" in compose.yaml.
LABEL org.opencontainers.image.title="docker-sandbox" \
      org.opencontainers.image.version="1.2.0"

# Packages, one group per line, in this order:
#   base       SSH server, certificates, shell utilities
#   languages  Python 3 (Node comes with the base image), Java 17 JDK
#   browser    headless Chromium and fonts, including CJK
#   documents  PDF text, Office conversion (LibreOffice without GUI), pandoc
#   archives   zip, 7-Zip, tar formats, cpio/rpm, SquashFS, format detection
#   binaries   ARM64 objdump and friends, for aarch64 software images
# The JDK's setup links its man pages into /usr/share/man/man1, which slim
# images leave out; without the folder the install fails.
RUN mkdir -p /usr/share/man/man1 \
 && apt-get update \
 && apt-get install -y --no-install-recommends \
      openssh-server ca-certificates curl git jq less procps rsync \
      python3 python3-pip python3-venv openjdk-17-jdk-headless \
      chromium fonts-noto-cjk fonts-noto-core \
      libreoffice-calc-nogui libreoffice-impress-nogui libreoffice-writer-nogui pandoc poppler-utils \
      unzip 7zip p7zip-full libarchive-tools bzip2 xz-utils zstd cpio rpm2cpio squashfs-tools file \
      binutils-aarch64-linux-gnu \
 && rm -rf /var/lib/apt/lists/* /etc/ssh/ssh_host_* \
 && usermod -p "*" node \
 && install -d -o node -g node -m 700 /home/node/.sshd \
 && install -d -o node -g node /workspace /share \
 && ln -s /workspace /home/node/workspace \
 && ln -s /share /home/node/share

# uv: fast Python package and version manager (uv, uvx). Pinned, so a
# rebuild gets the same uv; raise it deliberately.
COPY --from=ghcr.io/astral-sh/uv:0.13.13 /uv /uvx /usr/local/bin/

COPY sshd_config /etc/docker-sandbox/sshd_config
COPY entrypoint.sh /usr/local/bin/docker-sandbox-entrypoint
RUN chmod 755 /usr/local/bin/docker-sandbox-entrypoint

# Tools that look for Chrome find Debian's Chromium here. The container is
# the isolation boundary, so Chromium's own sandbox is off (it needs
# privileges the container does not have). SSH sessions don't inherit these:
# sshd_config sets the same values with SetEnv.
ENV CHROME_PATH=/usr/bin/chromium \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium \
    PUPPETEER_SKIP_DOWNLOAD=1 \
    PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 \
    CHROMIUM_FLAGS="--headless=new --no-sandbox --disable-dev-shm-usage"

# The entrypoint starts as root only to give "node" the UID and GID set at
# run time (PUID, PGID), so files in /workspace keep the host
# user's ownership. It then runs sshd as "node" on an unprivileged port;
# that sshd can only log in "node".
WORKDIR /workspace
EXPOSE 2222
ENTRYPOINT ["/usr/local/bin/docker-sandbox-entrypoint"]
