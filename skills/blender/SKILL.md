---
name: blender
description: 在正在运行的 Blender 里建模、上材质与 UV、烘焙、绑骨、动画、物理仿真、灯光渲染、导出交接。当任务涉及 Blender、3D 建模、网格、材质节点、UV、烘焙、骨骼绑定、关键帧、几何节点、渲染出图、FBX/glTF/USD 导出，或 Blender 工具不响应时使用。
license: MIT
metadata:
  author: local
  version: "1.0.0"
  domain: 3d
  requires-mcp: mifblender
---

# 用 Blender 干活

MifBlender 的 MCP 服务通过回环端口和**正在运行的 Blender** 里的插件通信。
Blender 没开、插件没启用，任何工具都会失败——这不是工具坏了。

## 开工前的三件事

1. **确认 Blender 在跑**，且 3D 视图按 `N` 能看到 **MifBridge** 面板显示 Listening。
   没开就让用户开，不要自己启动 Blender 进程（GUI 起来后还要等插件加载）。
2. **先调 `bl_status`**。它回报 Blender 版本、插件版本、哪些库和渲染器可用。
   拿不到结果就停下问用户，不要盲试其他工具。
3. **读现场再写**：`bl_scene_info` 看场景结构，`bl_list_objects` 看现有对象。
   在不知道场景里有什么的情况下改场景，等于闭眼改代码。

## 工具怎么找

lean 模式下只有三个工具直接可见，**看不见的工具不等于不存在**：

| 工具 | 用途 |
|---|---|
| `find_tools` | 用几个词搜工具，返回工具名和它所在的包 |
| `mif_call` | 按名字调用任意工具，不需要先启用包 |
| `run_python` | 在 Blender 里跑任意 Python（插件允许时） |

三层发现顺序：

1. `find_tools('<要干的事>')` 找到具体工具名；
2. `mif_call('<工具名>', {...})` 调用它；
3. 调用前想知道它的坑，用 `mif_call('mif_help', {'tool': '<工具名>'})`；
   想知道整个包的规则，用 `mif_call('mif_help', {'<包名>'})`；
   只想看调用形状不要长篇说明，加 `{'brief': true}`。

`mif_list_packs` 列全部包，`mif_enable_pack` 把某个包的工具加进自己的工具清单
（会重写缓存的提示词，只在确定要反复用同一包时才开）。

## 七个专业方向

每个方向都有对应的规则文本，开工前按方向取一次：

| 方向 | 取规则 | 典型任务 |
|---|---|---|
| 建模 | `mif_help('blender-modeling')` | 基本体、修改器、布尔、倒角、雕刻、曲线、几何节点、3D 打印检查 |
| 材质与烘焙 | `mif_help('blender-materials-and-baking')` | 节点材质、贴图、UV 展开与检查、烘焙贴图组 |
| 绑骨 | `mif_help('blender-rigging')` | 骨架、骨骼、权重、控制器、Rigify、形变测试 |
| 动画 | `mif_help('blender-animation')` | 关键帧、动作、NLA、驱动器、约束、形态键动画 |
| 灯光渲染 | `mif_help('blender-lighting-and-rendering')` | 灯光、HDRI、曝光、构图、渲染设置、合成、序列器 |
| 物理 | `mif_help('blender-physics')` | 刚体、布料、软体、流体、烟、粒子、缓存 |
| 导出交接 | `mif_help('blender-export-and-hand-off')` | FBX/glTF/OBJ/USD 导出、导入、引擎交接检查 |

跨方向的通用规则在 `mif_help('use-mifblender')`。

## 验证纪律

- **失败是响应里有 `error` 键，不是「没有 `ok`」**。`ok: true` 也可能带警告、部分结果或测得的零，要读。
- **每次写完都读回来**：工具会回它从场景里读到的东西，拿它和你要的比。
  不一致就修，或者如实说没做到。不要拿「我下发了什么」当结果。
- **别猜参数**。`bl_describe_op` 给操作符的真实参数，`mif_help` 给工具的坑。
  参数名猜错会被拒，被拒了先读说明再重试，不要换个名字硬试。
- **渲染出来看**。`bl_render_still`、`bl_render_viewport`、`bl_capture_views` 出图；
  除了全景要看近景——接缝、穿模、拉伸的贴图只有拉近才看得见。
- **批量提交**：已知互不依赖的一串步骤（一串修改器、材质、变换）放一个 `bl_batch`，
  一次往返、一个 undo 步骤；中途失败会说明哪些生效、哪些被跳过。
  后一步要用前一步结果的，必须单独调用。

## 撤销与副作用

- 一次调用 = 一个 undo 步骤。`bl_undo` 或 Blender 里 Ctrl+Z 可以回退。
- **写到磁盘的文件不会被 undo**。导出、烘焙、保存这类动作前先确认路径，
  覆盖已有文件前先问用户。

## 安全边界

- `run_python` 默认开着，等于允许在 Blender 进程里执行任意代码。
  带类型的 `bl_` 工具会校验输入、能回退；`run_python` 两样都没有。
  **能用带类型工具就别用 `run_python`**。
- 插件只监听 `127.0.0.1`，不外发网络。但 `run_python` 里写什么都能干，
  包括读写本机文件和联网——所以来源不明的场景文件不要直接跑。
- 要收紧就让用户在插件偏好里取消 **Allow run_python**，只留带类型的工具。

## 出问题时

| 现象 | 处理 |
|---|---|
| 所有工具都超时 | Blender 没开，或插件没启动（`N` 面板看 Listening） |
| 刚更新过插件，工具报版本不符 | 让用户**完全退出** Blender 再开，不是关窗口 |
| 只看到 `execute_blender_code` 之类 | 那不是 MifBlender，是别的 Blender 连接器，不要当 MifBlender 用 |
| 工具名被拒 | 先 `find_tools` 确认名字，`mif_help` 看它属于哪个包 |
| 渲染很慢或超时 | 调大 `MIF_BLENDER_TIMEOUT`（默认 180 秒），或降采样先出小图 |
