# docker-sandbox

A work container on a remote host, so an agent can run commands next to remote files
and software without access to the host itself. It has Node 22, Python 3 with `uv`, and
headless Chromium, and is reached over SSH on a published port.

| File | Purpose |
|---|---|
| [compose.yaml](compose.yaml) | The `docker-sandbox` service: security settings, published SSH port, mounts |
| [Dockerfile](Dockerfile) | Image: Node 22 (Debian bookworm), Python 3, `uv`, Chromium, Noto fonts including CJK, OpenSSH server, poppler-utils (`pdftotext`, `pdfinfo`), LibreOffice without GUI (Writer, Calc, Impress), pandoc, unpacking tools (7-Zip, bsdtar, bzip2, zstd, cpio, rpm2cpio, unsquashfs, file), binwalk 3 with extra extractors (sasquatch, vmlinux-to-elf, uefi-firmware-parser, lz4, lzop, cabextract, dtc, Sleuth Kit, SRecord), ARM64 binutils, OpenJDK 17 (headless JDK), git, curl, jq, rsync |
| [sshd_config](sshd_config) | Key-only login as `node`, no forwarding |
| [entrypoint.sh](entrypoint.sh) | Creates the SSH host key on first start, then runs sshd |
| [ssh_config.example](ssh_config.example) | Client SSH config for the agent's machine; copy to `ssh_config` (ignored) |

## Settings

All settings are in `compose.yaml`; edit them there.

| Setting | In `compose.yaml` | Shipped value |
|---|---|---|
| UID and GID the user `node` gets at each start: the host user that owns the workspace folder (`id -u`, `id -g`) | `environment`: `PUID`, `PGID` | `1000`, `1000` |
| Public keys allowed to log in, one per line (a YAML block for more than one) | `environment`: `SANDBOX_AUTHORIZED_KEYS` | A placeholder: no one can log in until it is set |
| Host port the SSH port is published on, on every interface | `ports`: left side | `2222` |
| Host folder mounted read-write as `/workspace` | `volumes`: left side of `:/workspace` | `./workspace` |
| Host folder mounted read-only as `/share` | `volumes`: left side of `:/share:ro` | `./share` |

## Setup

1. On the agent's machine, create a key used only for this:
   `ssh-keygen -t ed25519 -f ~/.ssh/id_sandbox -C docker-sandbox`
2. On the remote host, copy this folder, then in it:
   - Edit the [settings](#settings) in `compose.yaml` that don't fit, for example when
     `id -u` and `id -g` aren't 1000.
   - Set `SANDBOX_AUTHORIZED_KEYS` to the contents of `id_sandbox.pub`, a single line.
   - `mkdir workspace share`, or create the folders `compose.yaml` names. They are the
     only host folders sessions see: `/workspace` to work in, `/share` to read from.

   Create both folders before the first start: Docker creates a missing mount source
   as a root-owned folder.
3. `docker compose up -d --build`, then `docker compose logs` to check that sshd
   started.
4. On the agent's machine, in this folder: `cp ssh_config.example ssh_config` and set
   `HostName` to the remote host, and `Port` if you changed the published port.
   `ssh_config` is ignored by git.
5. Test, from the repo root:
   `ssh -F docker/ssh_config remote-sandbox 'node -v && python3 -V && chromium --version'`

The UID and GID and the login keys are applied at each start, not built into the
image: to change them, edit `compose.yaml` and run `docker compose up -d`, without a
rebuild. `docker compose restart` is not enough: it keeps the values the container was
created with.

## Isolation

- The entrypoint starts as root with five capabilities (`CHOWN`, `DAC_OVERRIDE`,
  `FOWNER`, `SETUID`, `SETGID`), only to give `node` the run-time UID and GID and fix
  ownership in `/home/node`. It then switches to `node`, which clears them, and
  `no-new-privileges` keeps them from coming back.
- sshd runs as `node` on port 2222, so every session is `node` with no capabilities.
  It allows key login only, as `node` only, with no TCP, socket, agent or X11
  forwarding and no tunnels.
- A session sees only the container, `/workspace` (read-write) and `/share`
  (read-only).
- The SSH host key is kept in the `sshd-keys` folder next to `compose.yaml`, so the
  fingerprint survives recreates and rebuilds. The folder may be created by Docker
  and is owned by the `PUID` user. sshd refuses a host key others can read, and some
  hosts show every file in a bind mount as 0777 (a Synology share with ACLs, for
  example), so at each start the entrypoint copies the key to
  `/run/docker-sandbox` inside the container with mode 600, and sshd reads that copy.
  On such a host, limit who can read `sshd-keys` with the share's own permissions.
  Delete the folder and clients will see a changed host key: clear the old one
  with `ssh-keygen -R '[<host>]:2222'`.
- The container is on Docker's default `bridge` network, so it can reach the internet
  and anything the host can route to. The SSH port is published from it.
- The SSH port is published on every host interface. Docker does this through its own
  firewall rules, which bypass `ufw` and `firewalld` zones on the host; limit who can
  reach it with rules in the `DOCKER-USER` chain.

## Use

- SSH sessions start in `node`'s home, `/home/node`, which links to both folders as
  `~/workspace` and `~/share`. Use those paths, or `cd /workspace` first.
- Files written in `/workspace` belong to the host user set in `PUID` and
  `PGID`. Writes to `/share` fail.
- File transfer: `scp`, `sftp` and `rsync` all work, with paths inside the container,
  for example `rsync -a remote-sandbox:/workspace/out/ ./out/`.
- Chromium runs without its own sandbox, because that needs privileges the container
  doesn't have; the container is the boundary. Chromium doesn't read `CHROMIUM_FLAGS`:
  pass them yourself, for example
  `chromium $CHROMIUM_FLAGS --remote-debugging-port=9222 about:blank`. Port forwarding
  is off, so drive it from a script inside the container.
- Puppeteer and Playwright are set to use `/usr/bin/chromium` and to skip their own
  browser downloads.
- Documents: `pdftotext -layout in.pdf -` for PDFs. `soffice --headless --convert-to
  pdf|csv|txt --outdir /workspace/out <file>` converts Office files (docx, xlsx, xlsb,
  pptx and older formats); `/share` is read-only, so write output to `/workspace`.
  `pandoc` converts docx to Markdown. For spreadsheet cells, use a Python library on
  demand, for example `uv run --with openpyxl python script.py` (or `pyxlsb` for .xlsb).
- Archives and software images: `unzip`, `7zz` or `7z`, `bsdtar`, `tar` with `xz`,
  `bzip2` or `zstd`, `cpio` and `rpm2cpio`, `unsquashfs`; `file` identifies a format;
  `aarch64-linux-gnu-objdump` reads ARM64 binaries. Extract into `/workspace`, never
  `/share`. Signature files (`.cms`) can be read with `openssl cms -cmsout -print
  -inform DER -in <file>.cms`.
- Firmware and software images whose layout is unknown: `binwalk <file>` lists what it
  finds and at which offsets; `binwalk -eM -C /workspace/<out> <file>` extracts every
  layer it recognises, recursively. Each layer is written out as a copy, so check free
  space first: extraction can take several times the image size.
  The image has no RAR extractor: RAR hits in Linux images are the format's signature
  inside libraries and tools (libarchive, `magic.mgc`), not archives, and binwalk logs
  them as failed extractions. Add `-x rar` to leave them out.

## Versions

The Dockerfile carries the image version in its `org.opencontainers.image.version`
label, and `compose.yaml` tags the image with the same version. Bump both with every
change to this folder, so `docker image ls docker-sandbox` shows which build runs.
The Node base image, `node:22-bookworm-slim`, follows Node 22 on Debian 12; `uv` is
pinned to an exact release; binwalk is pinned to a crate version and built
in a separate `rust:1-bookworm` stage, so only its binary reaches the image;
vmlinux-to-elf and uefi-firmware are pinned on PyPI and built in a
`debian:bookworm` stage (one of vmlinux-to-elf's dependencies needs a C compiler);
`srec2bin` is a wrapper around SRecord's `srec_cat`, because binwalk 3.1.0 calls a
command Debian doesn't ship; sasquatch is a pinned release `.deb`,
checked against its SHA-256.
