# Life Atlas · 生命图谱

[**在线体验**](https://qw1447135133-droid.github.io/life-atlas/)　·　[蝾螈脑切片](https://qw1447135133-droid.github.io/life-atlas/#spatial)　·　[生物图鉴](https://qw1447135133-droid.github.io/life-atlas/#field)　·　[操作指南与数据来源](docs/guide.md)

[![生命图谱首页动态演示，DNA 双螺旋通过点云转场依次变为蝾螈脑和出芽酵母](docs/screenshots/life-atlas.webp)](https://qw1447135133-droid.github.io/life-atlas/)

从一对碱基到一片栖息地，Life Atlas 用可旋转的三维模型、联动图表和分层场景展示不同尺度的生命结构。项目使用 Three.js、WebGL 2 和 Canvas 2D 构建，是受华大生命科学研究院公开研究启发的独立前端作品，未受该机构委托。

## 交互导览

在首页拖动双螺旋，点击「探索图谱」选择一对碱基。切换研究方向时，模型会散成点云，再聚成新的结构。按 **V** 可以在表面网格和三维点云之间切换。

| 基因组学 · 定位互补碱基 | 时空组学 · 展开蝾螈脑切片 |
|:---:|:---:|
| [![双链上高亮的 G–C 碱基对](docs/screenshots/base-pairs.jpg)](docs/screenshots/base-pairs.jpg) | [![蝾螈脑第 5 层与二维切面和信号计数联动](docs/screenshots/axolotl.jpg)](docs/screenshots/axolotl.jpg) |
| 选择 23 对演示碱基中的一对，拖动滑杆分离双链。 | 点选九个水平切面，查看对应位置和模拟信号。 |

### 生命智造

观察出芽酵母的细胞剖面，再进入染色体图谱。左侧柱条和右侧环段使用同一组参考长度，点击任意一个就能找到对应的染色体。

| 出芽酵母 · 细胞剖面 | 蓝晒模式 · 16 条核染色体 |
|:---:|:---:|
| [![出芽酵母及内部结构](docs/screenshots/yeast.jpg)](docs/screenshots/yeast.jpg) | [![深蓝背景的酵母染色体交互环图](docs/screenshots/chromosomes.jpg)](docs/screenshots/chromosomes.jpg) |

### 从细胞导航到野外取景

按 **T** 打开环形导航，拖向「生物图鉴」。移动指针观察远山、动物和近景之间的视差，点击标注查看细节，按 **S** 保存当前图版。

| 细胞导航 · 六个栏目 | 高原草甸 · 藏羚羊 |
|:---:|:---:|
| [![细胞模型与双螺旋环形导航](docs/screenshots/navigation.jpg)](docs/screenshots/navigation.jpg) | [![藏羚羊的长角、被毛和前蹄标注](docs/screenshots/chiru.jpg)](docs/screenshots/chiru.jpg) |

图鉴收录藏羚羊、大熊猫、中华穿山甲和猕猴。切换右上角的昼夜按钮，可以在同一栖息地对照两种姿态。

| 竹林日景 | 竹林夜景 |
|:---:|:---:|
| [![白天坐在竹林里进食的大熊猫](docs/screenshots/panda.jpg)](docs/screenshots/panda.jpg) | [![夜间在同一片竹林里休息的大熊猫](docs/screenshots/panda-night.jpg)](docs/screenshots/panda-night.jpg) |

## 访问与开发

访客可直接打开 [GitHub Pages 展厅](https://qw1447135133-droid.github.io/life-atlas/)，无需下载安装。首次点击会播放背景音乐，右上角的波形按钮可以暂停。

### 本地预览（仅开发时需要）

仓库已包含网页所需的脚本和素材。安装 Git 与 Python 3 后，在终端运行以下命令。

```sh
git clone https://github.com/qw1447135133-droid/life-atlas.git
cd life-atlas
python -m http.server 8765 --bind 127.0.0.1
```

在支持 WebGL 2 的浏览器中打开 [本机预览](http://127.0.0.1:8765/)。

### 修改源码与离线构建

使用 Node.js 24 和 npm，在仓库根目录执行以下命令。

```sh
npm ci
npm run build
```

GitHub Pages 从 main 分支的根目录直接发布静态文件。修改源码后，请将构建产物和源码一同提交。构建会更新 `app.js` 和 `assets/spatial.js`，并生成可独立打开的 `Life-Atlas.html`。三维模型、点云转场、照片分层和数据处理的实现见[项目结构与重建说明](docs/guide.md#项目结构与重建)。

## 数据与署名

- **时空组学**　[华大蝾螈脑再生研究](https://www.bgi.com/news/2022090401)提供研究背景。模型根据 Lazcano 等人的 [UNAM Axolotl Atlas v2.0](https://zenodo.org/records/4595016) 重建，包含分层、平滑和重新着色等处理，遵循 [CC BY 4.0](licenses/Axolotl.txt)。青色点是模拟信号。
- **生命智造**　核染色体参考长度来自 [UCSC sacCer3](https://hgdownload.soe.ucsc.edu/goldenPath/sacCer3/bigZips/sacCer3.chrom.sizes)。酵母细胞结构为艺术示意。
- **生物图鉴**　动物与栖息地画面由 AI 生成，昼夜姿态仅用于交互演示。以上截图均来自本项目实际运行页面。
- **代码与素材**　部分弹簧动画代码改编自 [YHMX](https://github.com/Yhmx6/YHMX)，详见 [MIT 许可](licenses/YHMX-MIT.txt)。Three.js、字体等第三方许可保存在 [licenses](licenses/) 中。页面中的机构标识归其权利人所有。
