#!/usr/bin/env bash
# SPDX-License-Identifier: Apache-2.0
# Run from dist/ with the expected release version.
set -euo pipefail

version="${1:?missing package version}"
asset_version="${version/+/_}"
deb="iteglow-control_${asset_version}_amd64.deb"
rpm_package="iteglow-control-${asset_version}-1.x86_64.rpm"
appimage="iteglow-control-${asset_version}-x86_64.AppImage"
bundle="mechrevo-system-daemon-${asset_version}-linux-x86_64"

# Match the four expected files even if a checksum was omitted from the manifest.
sha256sum -- "$deb" "$rpm_package" "$appimage" "$bundle.tar.gz" | diff -u SHA256SUMS -

native_version="$(sed -E 's/^([0-9]+\.[0-9]+\.[0-9]+)-/\1~/; s/-/./g' <<< "$version")"
deb_version="$(dpkg-deb -f "$deb" Version)"
rpm_version="$(rpm -qp --queryformat '%{VERSION}' "$rpm_package")"
if [[ "$deb_version" != "$native_version" || "$rpm_version" != "$native_version" ]]; then
  echo "error: expected $native_version in package metadata (deb=$deb_version, rpm=$rpm_version)" >&2
  exit 1
fi

dpkg-deb -I "$deb"
deb_depends="$(dpkg-deb -f "$deb" Depends)"
rpm_requires="$(rpm -qp --requires "$rpm_package")"
echo "$rpm_requires"
if grep -qi python <<< "$deb_depends" || grep -qi python <<< "$rpm_requires"; then
  echo "error: .deb or .rpm unexpectedly requires Python" >&2
  exit 1
fi

test -x "$appimage"
file "$appimage"

# tar checks every requested member and reports missing entries or a damaged archive.
bundle_members=(
  "$bundle/libexec/mechrevo-turbod"
  "$bundle/libexec/mechrevo-profile-guardd"
  "$bundle/libexec/mechrevo-profile-helper"
  "$bundle/libexec/mechrevo-acpi-check"
  "$bundle/libexec/mechrevo-powerd-sleep"
  "$bundle/libexec/mechrevo-turbo-helper"
  "$bundle/libexec/mechrevo-turbo-lifecycle"
  "$bundle/libexec/mechrevo-nvidia-hibernate-patch"
  "$bundle/systemd/mechrevo-turbo.service"
  "$bundle/systemd/mechrevo-profile-guard.service"
  "$bundle/systemd/mechrevo-acpi-baseline.service"
  "$bundle/systemd/mechrevo-profile-sleep.service"
  "$bundle/systemd/mechrevo-turbo-sleep.service"
  "$bundle/systemd/mechrevo-powerd-sleep.service"
  "$bundle/systemd/nvidia-powerd.service"
  "$bundle/systemd/dropins/mechrevo-powerd-sleep.service.d/10-sleep-order.conf"
  "$bundle/systemd/dropins/nvidia-suspend.service.d/10-sleep-target-order.conf"
  "$bundle/systemd/dropins/nvidia-hibernate.service.d/10-sleep-target-order.conf"
  "$bundle/systemd/dropins/nvidia-resume.service.d/10-sleep-target-order.conf"
  "$bundle/polkit/org.cybernova.mechrevo.profile.policy"
  "$bundle/polkit/49-mechrevo-profile.rules"
  "$bundle/config/mechrevo-turbo-validation.example.json"
  "$bundle/config/70-mechrevo-hibernate-shutdown.conf"
  "$bundle/config/nvidia-dkms.conf"
  "$bundle/config/nvidia-dbus.conf"
  "$bundle/dkms/dkms.conf"
  "$bundle/dkms/Makefile"
  "$bundle/dkms/mechrevo_turbo_lease.c"
  "$bundle/dkms/README.md"
  "$bundle/dkms/build-manifest.json"
  "$bundle/install-system.sh"
  "$bundle/licenses/LICENSE"
  "$bundle/licenses/NOTICE"
  "$bundle/licenses/ASSETS_LICENSES.md"
  "$bundle/licenses/GPL-2.0.txt"
)
tar -tzf "$bundle.tar.gz" "${bundle_members[@]}"
bundle_listing=$(tar -tvzf "$bundle.tar.gz")
if ! grep -qE '^-rw-------.*config/mechrevo-turbo-validation\.example\.json$' <<< "$bundle_listing"; then
  echo "error: qualification example must be mode 0600 in the archive" >&2
  exit 1
fi
