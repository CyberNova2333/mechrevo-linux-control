<!-- mechrevo-linux-control · 请保留适用项并填写真实证据；不适用标记 N/A 并说明理由。 / Keep applicable items; explain N/A and unrun checks. -->

## 变更说明 / Summary

<!-- 为什么改、改了什么、关联 Issue；不要在公开 PR 中披露敏感漏洞或凭据。 -->

## 影响范围 / Impact

<!-- 受影响模块、兼容性、配置/数据/接口迁移、回滚方式；无影响请说明。 -->

## 验证 / Verification

| 检查或命令 / Check or command | 结果 / Result | 证据、环境或未运行原因 / Evidence or limitation |
| --- | --- | --- |
| | | |

## 项目专项检查 / Project-specific checks

- [ ] 硬件控制：声明已测机型/BIOS/内核及设备；EC/WMI、HID、风扇/水冷写入有边界检查和恢复策略。
- [ ] 权限与服务：Polkit、Unix socket、系统/会话守护、休眠恢复及权限隔离；验证不支持设备的拒绝路径。
- [ ] UI/Tauri 与打包：检查遥测数据、界面与 native command 契约、发行包依赖；模拟 UI 不等同硬件实测。
- [ ] 记录相关 Rust 测试、`ui-tauri` 构建、内核模块/打包和实际机器验收；不得未经授权触发硬件写入。

## 通用检查 / Common checklist

- [ ] 变更与文档、配置、测试及实际行为一致；已列明兼容性、风险和未验证项。
- [ ] 遵循本仓库现行提交、署名、签名与分支要求；未绕过测试或安全门禁。
- [ ] 未引入凭据、个人敏感数据、未经授权的第三方素材；新增第三方内容已记录来源及有效许可。

## 贡献与授权 / Contribution and licensing

- [ ] 我拥有提交内容所需的授权权限，并按适用的组件许可证（用户态及文档为 `Apache-2.0`，内核模块为 `GPL-2.0-only`）与贡献指南提供贡献。 / I have the necessary rights and submit under the applicable component licenses (`Apache-2.0` for userspace/docs, `GPL-2.0-only` for the kernel module) and contribution policy.

<!-- 如引入第三方组件或需在 NOTICE 中保留的声明，请按 CONTRIBUTING.md 与 ASSETS_LICENSES.md 如实列明来源及有效许可。 -->
第三方声明或署名补充（如适用）/ Third-party or NOTICE attribution (if applicable):
