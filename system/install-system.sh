#!/bin/sh
# SPDX-License-Identifier: Apache-2.0
# This file is part of MECHREVO Linux Control and is licensed under Apache-2.0 (see LICENSE and NOTICE).
#
# Install the companion system archive produced by BUILD_SYSTEM_BUNDLE=1.
# Run as root from the extracted archive directory. The active qualification
# manifest is intentionally not installed: author it from the example and the
# hardware evidence before starting the turbo service.
set -eu

if [ "$(id -u)" -ne 0 ]; then
    echo "error: run as root" >&2
    exit 1
fi

SRC_DIR=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
DKMS_NAME=mechrevo-turbo-lease
DKMS_VERSION=$(sed -n 's/^PACKAGE_VERSION="\(.*\)"$/\1/p' "$SRC_DIR/dkms/dkms.conf")
if [ -z "$DKMS_VERSION" ]; then
    echo "error: cannot read PACKAGE_VERSION from dkms.conf" >&2
    exit 1
fi
DKMS_SRC="/usr/src/${DKMS_NAME}-${DKMS_VERSION}"

install -d -m 0755 /usr/local/libexec /etc/systemd/system /etc/systemd/sleep.conf.d \
    /etc/dkms /etc/dbus-1/system.d /etc/polkit-1/rules.d /usr/share/polkit-1/actions

for bin in mechrevo-turbod mechrevo-profile-guardd mechrevo-profile-helper \
    mechrevo-acpi-check mechrevo-powerd-sleep mechrevo-turbo-helper \
    mechrevo-turbo-lifecycle mechrevo-nvidia-hibernate-patch
do
    install -m 0755 "$SRC_DIR/libexec/$bin" "/usr/local/libexec/$bin"
done

for unit in mechrevo-turbo.service mechrevo-profile-guard.service \
    mechrevo-acpi-baseline.service mechrevo-profile-sleep.service \
    mechrevo-turbo-sleep.service mechrevo-powerd-sleep.service \
    nvidia-powerd.service
do
    install -m 0644 "$SRC_DIR/systemd/$unit" "/etc/systemd/system/$unit"
done

find "$SRC_DIR/systemd/dropins" -type f -name '*.conf' | while IFS= read -r file; do
    rel=${file#"$SRC_DIR/systemd/dropins/"}
    install -D -m 0644 "$file" "/etc/systemd/system/$rel"
done

install -m 0644 "$SRC_DIR/polkit/org.cybernova.mechrevo.profile.policy" \
    /usr/share/polkit-1/actions/org.cybernova.mechrevo.profile.policy
if [ "${INSTALL_POLKIT_RULE:-0}" = "1" ]; then
    install -m 0644 "$SRC_DIR/polkit/49-mechrevo-profile.rules" \
        /etc/polkit-1/rules.d/49-mechrevo-profile.rules
else
    echo "note: passwordless profile rule not installed (set INSTALL_POLKIT_RULE=1 to opt in)"
fi
install -m 0644 "$SRC_DIR/config/70-mechrevo-hibernate-shutdown.conf" \
    /etc/systemd/sleep.conf.d/70-mechrevo-hibernate-shutdown.conf
if [ -f /etc/dkms/nvidia.conf ]; then
    cp -a /etc/dkms/nvidia.conf "/etc/dkms/nvidia.conf.bak-$(date +%Y%m%d%H%M%S)"
fi
install -m 0644 "$SRC_DIR/config/nvidia-dkms.conf" /etc/dkms/nvidia.conf
install -m 0644 "$SRC_DIR/config/nvidia-dbus.conf" /etc/dbus-1/system.d/nvidia-dbus.conf
install -m 0600 "$SRC_DIR/config/mechrevo-turbo-validation.example.json" \
    /etc/mechrevo-turbo-validation.example.json

install -d -m 0755 "$DKMS_SRC"
for file in dkms.conf Makefile mechrevo_turbo_lease.c README.md build-manifest.json; do
    install -m 0644 "$SRC_DIR/dkms/$file" "$DKMS_SRC/$file"
done
if ! dkms status -m "$DKMS_NAME" -v "$DKMS_VERSION" | grep -q .; then
    dkms add -m "$DKMS_NAME" -v "$DKMS_VERSION"
fi
kernel=$(uname -r)
dkms build -m "$DKMS_NAME" -v "$DKMS_VERSION" -k "$kernel" --force
dkms install -m "$DKMS_NAME" -v "$DKMS_VERSION" -k "$kernel" --force

systemctl daemon-reload
systemctl enable mechrevo-acpi-baseline.service mechrevo-profile-guard.service \
    mechrevo-profile-sleep.service mechrevo-turbo.service mechrevo-turbo-sleep.service \
    mechrevo-powerd-sleep.service

cat <<'EOF'
Installed. Before the first boot:
  1. Author /etc/mechrevo-turbo-validation.json from the example, using
     `modinfo -F srcversion mechrevo_turbo_lease` and root:root 0600.
  2. Reboot so the DKMS module, sleep drop-ins and NVIDIA hook load cleanly.
If /run/mechrevo-turbo-sleep.json from an older v1 build exists, delete it
after the reboot (v1 markers are rejected by design).
EOF
