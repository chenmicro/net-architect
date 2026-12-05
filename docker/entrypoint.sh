#!/bin/sh
# Starts as root: writes SANDBOX_AUTHORIZED_KEYS to the file sshd reads, gives
# the user "node" the UID and GID from PUID and PGID, then
# re-runs itself as that user. As "node": creates the SSH host key on first
# start (kept in the sshd-keys folder, so the fingerprint survives recreates),
# copies it to a container-only folder with mode 600, then runs sshd in the
# foreground.
set -eu

# sshd refuses a host key that others can read. Bind mounts on some hosts (a
# Synology share with ACLs, for example) show every file as 0777 whatever
# chmod does, so sshd reads a copy kept inside the container instead.
store=/home/node/.sshd
run=/run/docker-sandbox

if [ "$(id -u)" = 0 ]; then
  # Root-owned and not writable by "node", as sshd's StrictModes requires.
  keys=/etc/docker-sandbox/authorized_keys
  printf '%s\n' "${SANDBOX_AUTHORIZED_KEYS:-}" > "$keys"
  chmod 644 "$keys"
  if [ -z "${SANDBOX_AUTHORIZED_KEYS:-}" ]; then
    echo "docker-sandbox: SANDBOX_AUTHORIZED_KEYS is empty; no one can log in" >&2
  fi

  uid=${PUID:-1000}
  gid=${PGID:-1000}
  [ "$(id -g node)" = "$gid" ] || groupmod -o -g "$gid" node
  [ "$(id -u node)" = "$uid" ] || usermod -o -u "$uid" -g "$gid" node
  # usermod moves only files the old UID owned; the sshd-keys folder may hold
  # others, or be owned by root if Docker created it.
  chown -R "$uid:$gid" /home/node
  install -d -o "$uid" -g "$gid" -m 700 "$run"
  # Changing UID drops root's capabilities, and no-new-privileges keeps
  # them from coming back.
  exec setpriv --reuid="$uid" --regid="$gid" --init-groups "$0" "$@"
fi

key=ssh_host_ed25519_key
if [ ! -f "$store/$key" ]; then
  ssh-keygen -q -t ed25519 -N '' -C docker-sandbox -f "$store/$key"
fi
install -m 600 "$store/$key" "$run/$key"
install -m 644 "$store/$key.pub" "$run/$key.pub"

exec /usr/sbin/sshd -D -e -f /etc/docker-sandbox/sshd_config
