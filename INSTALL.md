# uTools 插件安装和测试指南

## 安装步骤

### 1. 插件文件结构确认
确保插件目录包含以下文件：
```
json-model-generator-utools/
├── plugin.json          # 插件配置文件
├── package.json         # npm 包配置
├── index.html           # 主界面
├── app.js               # 主要逻辑
├── preload.js           # 预加载脚本
├── logo.svg             # 插件图标
└── README.md            # 说明文档
```

### 2. uTools 开发者模式安装

1. 打开 uTools
2. 按 `Ctrl/Cmd + ,` 打开设置
3. 在左侧选择 "插件管理"
4. 点击右上角的 "开发者" 按钮
5. 选择 "安装开发插件"
6. 选择插件目录 `json-model-generator-utools`
7. 点击确认安装

### 3. 插件使用

安装成功后，在 uTools 主界面输入以下任一关键词：
- `json-model`
- `json转模型` 
- `JSON to Model`
- `json generator`
- `model generator`

## 功能测试

### 测试用例 1: 基本 JSON 转换
输入：
```json
{
  "name": "John Doe",
  "age": 30,
  "isActive": true
}
```

预期输出（Swift Codable）：
```swift
import Foundation

struct RootClass : Codable {
    let name : String?
    let age : Int?
    let isActive : Bool?
    
    enum CodingKeys: String, CodingKey {
        case name = "name"
        case age = "age"
        case isActive = "isActive"
    }
    
    init(from decoder: Decoder) throws {
        let values = try decoder.container(keyedBy: CodingKeys.self)
        name = try values.decodeIfPresent(String.self, forKey: .name)
        age = try values.decodeIfPresent(Int.self, forKey: .age)
        isActive = try values.decodeIfPresent(Bool.self, forKey: .isActive)
    }
}
```

### 测试用例 2: 嵌套对象
输入：
```json
{
  "user": {
    "name": "John",
    "profile": {
      "avatar": "avatar.jpg",
      "bio": "Developer"
    }
  },
  "posts": [
    {
      "title": "Hello World",
      "tags": ["swift", "ios"]
    }
  ]
}
```

应该生成多个类文件，包括主类和嵌套类。

### 测试用例 3: 数组处理
输入：
```json
{
  "items": [
    {
      "id": 1,
      "name": "Item 1"
    },
    {
      "id": 2,
      "name": "Item 2"
    }
  ]
}
```

应该正确生成数组类型和元素类型。

## 故障排除

### 问题 1: 插件无法安装
- 检查 `plugin.json` 格式是否正确
- 确认所有必需文件都存在
- 查看 uTools 控制台错误信息

### 问题 2: 插件无法启动
- 检查 `preload.js` 语法是否正确
- 确认 uTools API 调用是否正确
- 查看浏览器开发者工具控制台

### 问题 3: 代码生成错误
- 验证输入 JSON 格式是否正确
- 检查语言模板配置
- 查看浏览器控制台错误信息

### 问题 4: 界面显示异常
- 检查 CSS 样式是否正确加载
- 确认 HTML 结构完整
- 验证 JavaScript 事件绑定

## 开发调试

### 启用开发者工具
在插件界面中按 `F12` 或 `Ctrl/Cmd + Shift + I` 打开开发者工具进行调试。

### 日志输出
在代码中添加 `console.log()` 语句来输出调试信息。

### 热重载
修改代码后，在 uTools 插件管理中点击 "重新加载" 按钮。

## 性能优化建议

1. **大型 JSON 处理**: 对于超大 JSON 文件，考虑添加进度指示器
2. **内存管理**: 及时清理不需要的变量和事件监听器
3. **响应速度**: 使用防抖技术优化实时验证功能

## 打包发布

### 创建发布包
1. 确保所有文件完整
2. 测试所有功能正常
3. 使用 uTools 开发者工具打包为 `.upx` 文件
4. 在 uTools 插件商店发布

### 版本管理
更新 `plugin.json` 和 `package.json` 中的版本号，遵循语义化版本规范。