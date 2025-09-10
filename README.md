# JSON Model Generator - uTools Plugin

A powerful uTools plugin that converts JSON data into model classes for multiple programming languages. Based on the popular JSONExport project by Ahmed Ali.

## Features

- **Multi-language Support**: Generate model classes for Swift, Java, Objective-C, and more
- **Multiple Swift Variants**: Support for Codable, Class, Struct patterns
- **Framework Support**: Templates for popular frameworks like Gson, Realm, CoreData
- **Customizable Output**: Configure class names, prefixes, parent classes
- **Constructor Generation**: Optional constructor and utility method generation
- **Real-time Preview**: Instant code generation with syntax validation

## Supported Languages

### Swift
- Swift - Codable (recommended for iOS 11+)
- Swift - Class (traditional approach)
- Swift - Struct (value types)

### Java
- Java - Android (standard Android development)
- Java - Gson (with Gson library support)

### Objective-C
- Objective-C - iOS
- Objective-C - macOS

## Usage

1. Launch uTools and type one of the keywords:
   - `json-model`
   - `json转模型`
   - `JSON to Model`
   - `json generator`

2. Paste your JSON data in the input area

3. Configure your preferences:
   - Select target language
   - Set class name and prefix
   - Choose whether to include constructors and utility methods

4. Click "Generate Code" to create your model classes

5. Copy the generated code to your project

## Example

Input JSON:
```json
{
  "name": "John Doe",
  "age": 30,
  "email": "john@example.com",
  "address": {
    "street": "123 Main St",
    "city": "Anytown"
  }
}
```

Generated Swift Code (Codable):
```swift
import Foundation

struct RootClass : Codable {
    let name : String?
    let age : Int?
    let email : String?
    let address : Address?
    
    enum CodingKeys: String, CodingKey {
        case name = "name"
        case age = "age" 
        case email = "email"
        case address
    }
    
    init(from decoder: Decoder) throws {
        let values = try decoder.container(keyedBy: CodingKeys.self)
        name = try values.decodeIfPresent(String.self, forKey: .name)
        age = try values.decodeIfPresent(Int.self, forKey: .age)
        email = try values.decodeIfPresent(String.self, forKey: .email)
        address = try Address(from: decoder)
    }
}
```

## Installation

1. Download the plugin files
2. Open uTools
3. Go to Plugin Management
4. Install from local folder
5. Select the plugin directory

## Credits

This plugin is based on [JSONExport](https://github.com/Ahmed-Ali/JSONExport) by Ahmed Ali, adapted for the uTools ecosystem.

## License

This project maintains the same license as the original JSONExport project.