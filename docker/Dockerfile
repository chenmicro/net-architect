# Work container reached over SSH: Node, Python, headless Chromium.
# Debian's chromium package is used (not Google Chrome) because it is
# built for both amd64 and arm64.

# Build stage: binwalk 3 (firmware and image analysis) has no Debian package
# and no prebuilt binary, so it is compiled here and only the binary is
# copied into the image. Same Debian release as the image, so the shared
# libraries match. Pinned, with the crate's own lock file; raise it deliberately.
FROM rust:1-bookworm AS binwalk
RUN apt-get update \
 && apt-get install -y --no-install-recommends libfontconfig1-dev liblzma-dev libbz2-dev pkg-config \
 && cargo install binwalk --version 3.1.0 --locked --root /opt/binwalk

# Build stage: Python extractors binwalk calls, each in its own virtual
# environment, copied whole into the image. Debian's Python 3.11 at
# /usr/bin/python3 is the same in both stages, so they run unchanged. Pinned.
#   vmlinux-to-elf      Linux kernel image to ELF with symbols; its minilzo
#                       dependency ships only as source, hence the compiler
#   uefi-firmware       uefi-firmware-parser, for UEFI firmware and BIOS ROMs
FROM debian:bookworm AS pytools
RUN apt-get update \
 && apt-get install -y --no-install-recommends build-essential python3-dev python3-venv \
 && python3 -m venv /opt/vmlinux-to-elf \
 && /opt/vmlinux-to-elf/bin/pip install --no-cache-dir vmlinux-to-elf==1.4.0 \
 && python3 -m venv /opt/uefi-firmware \
 && /opt/uefi-firmware/bin/pip install --no-cache-dir uefi-firmware==1.17

FROM node:22-bookworm-slim

# Image version: bump it with every change to this folder, and set the same
# tag on "image:" in compose.yaml.
LABEL org.opencontainers.image.title="docker-sandbox" \
      org.opencontainers.image.version="1.5.0"

# Packages, one group per line, in this order:
#   base       SSH server, certificates, shell utilities
#   languages  Python 3 (Node comes with the base image), Java 17 JDK
#   browser    headless Chromium and fonts, including CJK
#   documents  PDF text, Office conversion (LibreOffice without GUI), pandoc
#   archives   zip, 7-Zip, tar formats, cpio/rpm, SquashFS, format detection
#   binwalk    libraries binwalk links against, and extractors it calls
#   binaries   ARM64 objdump and friends, for aarch64 software images
# The JDK's setup links its man pages into /usr/share/man/man1, which slim
# images leave out; without the folder the install fails.
# sasquatch (SquashFS, including vendor-modified variants, for binwalk) has
# no Debian package: its release .deb is installed, checked against the
# release's SHA-256. Pinned; raise it deliberately.
ARG SASQUATCH_RELEASE=sasquatch-v4.5.1-6
RUN mkdir -p /usr/share/man/man1 \
 && apt-get update \
 && apt-get install -y --no-install-recommends \
      openssh-server ca-certificates curl git jq less procps rsync \
      python3 python3-pip python3-venv openjdk-17-jdk-headless \
      chromium fonts-noto-cjk fonts-noto-core \
      libreoffice-calc-nogui libreoffice-impress-nogui libreoffice-writer-nogui pandoc poppler-utils \
      unzip 7zip p7zip-full libarchive-tools bzip2 xz-utils zstd cpio rpm2cpio squashfs-tools file \
      libfontconfig1 liblzma5 libbz2-1.0 lz4 lzop cabextract device-tree-compiler sleuthkit srecord \
      binutils-aarch64-linux-gnu \
 && arch="$(dpkg --print-architecture)" \
 && case "$arch" in \
      amd64) sum=efbc92bd27594e01211e1b582f105a463a0017360a0746a93de3f283906ade95 ;; \
      arm64) sum=28e57a4ff545da32a65c3e061ff8a51e5ebaa5d170985c49f0b3eef08923476e ;; \
      *) echo "no sasquatch build for $arch" >&2; exit 1 ;; \
    esac \
 && curl -fsSL -o /tmp/sasquatch.deb \
      "https://github.com/onekey-sec/sasquatch/releases/download/${SASQUATCH_RELEASE}/sasquatch_1.0_${arch}.deb" \
 && echo "$sum  /tmp/sasquatch.deb" | sha256sum -c - \
 && apt-get install -y --no-install-recommends /tmp/sasquatch.deb \
 && rm /tmp/sasquatch.deb \
 && rm -rf /var/lib/apt/lists/* /etc/ssh/ssh_host_* \
 && usermod -p "*" node \
 && install -d -o node -g node -m 700 /home/node/.sshd \
 && install -d -o node -g node /workspace /share \
 && ln -s /workspace /home/node/workspace \
 && ln -s /share /home/node/share

# uv: fast Python package and version manager (uv, uvx). Pinned, so a
# rebuild gets the same uv; raise it deliberately.
COPY --from=ghcr.io/astral-sh/uv:0.13.13 /uv /uvx /usr/local/bin/

# binwalk 3 and its Python extractors, from the build stages above.
# binwalk 3.1.0 converts Motorola S-records with "srec2bin <in> <out>",
# which Debian doesn't have; the wrapper runs SRecord's srec_cat instead,
# as later binwalk releases do.
COPY --from=binwalk /opt/binwalk/bin/binwalk /usr/local/bin/
COPY --from=pytools /opt/vmlinux-to-elf /opt/vmlinux-to-elf
COPY --from=pytools /opt/uefi-firmware /opt/uefi-firmware
RUN ln -s /opt/vmlinux-to-elf/bin/vmlinux-to-elf /usr/local/bin/vmlinux-to-elf \
 && ln -s /opt/uefi-firmware/bin/uefi-firmware-parser /usr/local/bin/uefi-firmware-parser \
 && printf '#!/bin/sh\n# binwalk 3.1.0 calls srec2bin <in> <out>: convert with srec_cat.\nexec srec_cat "$1" -o "$2" -binary\n' \
      > /usr/local/bin/srec2bin \
 && chmod 755 /usr/local/bin/srec2bin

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
