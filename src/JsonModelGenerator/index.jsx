import { useState, useEffect } from 'react'
import './index.css'

export default function JsonModelGenerator({ enterAction }) {
  // State management
  const [jsonInput, setJsonInput] = useState('')
  const [language, setLanguage] = useState('swift-codable')
  const [className, setClassName] = useState('RootClass')
  const [classPrefix, setClassPrefix] = useState('')
  const [parentClass, setParentClass] = useState('')
  const [includeConstructors, setIncludeConstructors] = useState(true)
  const [includeUtilities, setIncludeUtilities] = useState(true)
  const [generatedFiles, setGeneratedFiles] = useState([])
  const [activeTab, setActiveTab] = useState('main')
  const [status, setStatus] = useState({ message: '', type: '', visible: false })

  // Language templates
  const languageTemplates = {
    'swift-codable': {
      displayName: 'Swift - Codable',
      fileExtension: 'swift',
      staticImports: 'import Foundation',
      modelDefinition: '\nstruct <!ModelName!> : Codable ',
      modelEnd: '\n}',
      instanceVarDefinition: '\tlet <!VarName!> : <!VarType!>?\n',
      arrayType: '[<!ElementType!>]',
      dataTypes: {
        stringType: 'String',
        boolType: 'Bool',
        floatType: 'Float',
        doubleType: 'Double',
        intType: 'Int'
      },
      constructors: [
        {
          signature: '\tenum CodingKeys: String, CodingKey ',
          bodyStart: '{\n',
          bodyEnd: '\t}\n',
          fetchBasicTypePropertyFromMap: '\t\tcase <!VarName!> = "<!JsonKeyName!>"\n',
          fetchCustomTypePropertyFromMap: '\t\tcase <!VarName!>\n',
          fetchArrayOfCustomTypePropertyFromMap: '\t\tcase <!VarName!> = "<!JsonKeyName!>"\n'
        },
        {
          signature: '\tinit(from decoder: Decoder) throws ',
          bodyStart: '{\n\t\tlet values = try decoder.container(keyedBy: CodingKeys.self)\n',
          bodyEnd: '\t}\n',
          fetchBasicTypePropertyFromMap: '\t\t<!VarName!> = try values.decodeIfPresent(<!VarType!>.self, forKey: .<!VarName!>)\n',
          fetchCustomTypePropertyFromMap: '\t\t<!VarName!> = try <!VarType!>(from: decoder)\n',
          fetchArrayOfCustomTypePropertyFromMap: '\t\t<!VarName!> = try values.decodeIfPresent(<!VarType!>.self, forKey: .<!VarName!>)\n'
        }
      ]
    },
    'swift-struct': {
      displayName: 'Swift - Struct',
      fileExtension: 'swift',
      staticImports: 'import Foundation',
      modelDefinition: '\nstruct <!ModelName!>',
      modelEnd: '\n}',
      instanceVarDefinition: '\tvar <!VarName!> : <!VarType!>!\n',
      arrayType: '[<!ElementType!>]',
      dataTypes: {
        stringType: 'String',
        boolType: 'Bool',
        floatType: 'Float',
        doubleType: 'Double',
        intType: 'Int'
      },
      constructors: [
        {
          signature: '\tinit(fromDictionary dictionary: [String:Any])',
          bodyStart: '{\n',
          bodyEnd: '\t}\n',
          fetchBasicTypePropertyFromMap: '\t\t<!VarName!> = dictionary["<!JsonKeyName!>"] as? <!VarType!>\n',
          fetchCustomTypePropertyFromMap: '\t\tif let <!VarName!>Data = dictionary["<!JsonKeyName!>"] as? [String:Any]{\n\t\t\t\t<!VarName!> = <!VarType!>(fromDictionary: <!VarName!>Data)\n\t\t\t}\n',
          fetchArrayOfCustomTypePropertyFromMap: '\t\t<!VarName!> = [<!ElementType!>]()\n\t\tif let <!VarName!>Array = dictionary["<!JsonKeyName!>"] as? [[String:Any]]{\n\t\t\tfor dic in <!VarName!>Array{\n\t\t\t\tlet value = <!ElementType!>(fromDictionary: dic)\n\t\t\t\t<!VarName!>.append(value)\n\t\t\t}\n\t\t}\n'
        }
      ],
      utilityMethods: [
        {
          signature: '\tfunc toDictionary() -> [String:Any]',
          bodyStart: '\n\t{\n',
          bodyEnd: '\t}\n',
          body: '\t\tvar dictionary = [String:Any]()\n',
          returnStatement: '\t\treturn dictionary\n',
          forEachProperty: '\t\tif <!VarName!> != nil{\n\t\t\tdictionary["<!JsonKeyName!>"] = <!VarName!>\n\t\t}\n',
          forEachCustomTypeProperty: '\t\tif <!VarName!> != nil{\n\t\t\tdictionary["<!JsonKeyName!>"] = <!VarName!>.toDictionary()\n\t\t}\n',
          forEachArrayOfCustomTypeProperty: '\t\tif <!VarName!> != nil{\n\t\t\tvar dictionaryElements = [[String:Any]]()\n\t\t\tfor <!VarName!>Element in <!VarName!> {\n\t\t\t\tdictionaryElements.append(<!VarName!>Element.toDictionary())\n\t\t\t}\n\t\t\tdictionary["<!JsonKeyName!>"] = dictionaryElements\n\t\t}\n'
        }
      ]
    },
    'swift-class': {
      displayName: 'Swift - Class',
      fileExtension: 'swift',
      staticImports: 'import Foundation',
      modelDefinition: '\nclass <!ModelName!>',
      modelEnd: '\n}',
      instanceVarDefinition: '\tvar <!VarName!> : <!VarType!>!\n',
      arrayType: '[<!ElementType!>]',
      dataTypes: {
        stringType: 'String',
        boolType: 'Bool',
        floatType: 'Float',
        doubleType: 'Double',
        intType: 'Int'
      },
      constructors: [
        {
          signature: '\tinit(fromDictionary dictionary: [String:Any])',
          bodyStart: '{\n',
          bodyEnd: '\t}\n',
          fetchBasicTypePropertyFromMap: '\t\t<!VarName!> = dictionary["<!JsonKeyName!>"] as? <!VarType!>\n',
          fetchCustomTypePropertyFromMap: '\t\tif let <!VarName!>Data = dictionary["<!JsonKeyName!>"] as? [String:Any]{\n\t\t\t<!VarName!> = <!VarType!>(fromDictionary: <!VarName!>Data)\n\t\t}\n',
          fetchArrayOfCustomTypePropertyFromMap: '\t\t<!VarName!> = [<!ElementType!>]()\n\t\tif let <!VarName!>Array = dictionary["<!JsonKeyName!>"] as? [[String:Any]]{\n\t\t\tfor dic in <!VarName!>Array{\n\t\t\t\tlet value = <!ElementType!>(fromDictionary: dic)\n\t\t\t\t<!VarName!>.append(value)\n\t\t\t}\n\t\t}\n'
        }
      ],
      utilityMethods: [
        {
          signature: '\tfunc toDictionary() -> [String:Any]',
          bodyStart: '\n\t{\n',
          bodyEnd: '\t}\n',
          body: '\t\tvar dictionary = [String:Any]()\n',
          returnStatement: '\t\treturn dictionary\n',
          forEachProperty: '\t\tif <!VarName!> != nil{\n\t\t\tdictionary["<!JsonKeyName!>"] = <!VarName!>\n\t\t}\n',
          forEachCustomTypeProperty: '\t\tif <!VarName!> != nil{\n\t\t\tdictionary["<!JsonKeyName!>"] = <!VarName!>.toDictionary()\n\t\t}\n',
          forEachArrayOfCustomTypeProperty: '\t\tif <!VarName!> != nil{\n\t\t\tvar dictionaryElements = [[String:Any]]()\n\t\t\tfor <!VarName!>Element in <!VarName!> {\n\t\t\t\tdictionaryElements.append(<!VarName!>Element.toDictionary())\n\t\t\t}\n\t\t\tdictionary["<!JsonKeyName!>"] = dictionaryElements\n\t\t}\n'
        }
      ]
    },
    'java-android': {
      displayName: 'Java - Android',
      fileExtension: 'java',
      staticImports: 'import java.util.*;\nimport org.json.*;',
      modelDefinition: '\npublic class <!ModelName!>',
      modelEnd: '\n}',
      instanceVarDefinition: '\tpublic <!VarType!> <!VarName!>;\n',
      arrayType: 'ArrayList<<!ElementType!>>',
      dataTypes: {
        stringType: 'String',
        boolType: 'boolean',
        floatType: 'float',
        doubleType: 'double',
        intType: 'int'
      },
      constructors: [
        {
          signature: '\tpublic <!ModelName!>(JSONObject object)',
          bodyStart: '{\n\t\ttry{\n',
          bodyEnd: '\t\t} catch (Exception ex){\n\t\t\tex.printStackTrace();\n\t\t}\n\t}\n',
          fetchBasicTypePropertyFromMap: '\t\t\tthis.<!VarName!> = object.opt<!VarTypeReplace!>("<!JsonKeyName!>");\n',
          fetchCustomTypePropertyFromMap: '\t\t\tif(object.has("<!JsonKeyName!>")){\n\t\t\t\tthis.<!VarName!> = new <!VarType!>(object.getJSONObject("<!JsonKeyName!>"));\n\t\t\t}\n',
          fetchArrayOfCustomTypePropertyFromMap: '\t\t\tif(object.has("<!JsonKeyName!>")){\n\t\t\t\tthis.<!VarName!> = new <!VarType!>();\n\t\t\t\tJSONArray <!VarName!>Array = object.getJSONArray("<!JsonKeyName!>");\n\t\t\t\tfor(int i = 0; i < <!VarName!>Array.length(); i++){\n\t\t\t\t\tthis.<!VarName!>.add(new <!ElementType!>(<!VarName!>Array.getJSONObject(i)));\n\t\t\t\t}\n\t\t\t}\n'
        }
      ]
    },
    'objc-ios': {
      displayName: 'Objective-C - iOS',
      fileExtension: 'm',
      staticImports: '#import <Foundation/Foundation.h>',
      modelDefinition: '\n@interface <!ModelName!> ()\n@end\n@implementation <!ModelName!>\n',
      modelEnd: '\n@end',
      instanceVarDefinition: '@property (nonatomic, strong) <!VarType!> *<!VarName!>;\n',
      arrayType: 'NSArray',
      dataTypes: {
        stringType: 'NSString',
        boolType: 'BOOL',
        floatType: 'CGFloat',
        doubleType: 'double',
        intType: 'NSInteger'
      },
      constructors: [
        {
          signature: '\n-(instancetype)initWithDictionary:(NSDictionary *)dictionary\n',
          bodyStart: '{\n\tself = [super init];',
          bodyEnd: '\treturn self;\n}\n',
          fetchBasicTypePropertyFromMap: '\n\tif(dictionary[@"<!JsonKeyName!>"] != nil){\n\t\tself.<!VarName!> = dictionary[@"<!JsonKeyName!>"];\n\t}',
          fetchCustomTypePropertyFromMap: '\n\tif(dictionary[@"<!JsonKeyName!>"] != nil){\n\t\tself.<!VarName!> = [[<!VarType!> alloc] initWithDictionary:dictionary[@"<!JsonKeyName!>"]];\n\t}',
          fetchArrayOfCustomTypePropertyFromMap: '\n\tif(dictionary[@"<!JsonKeyName!>"] != nil && [dictionary[@"<!JsonKeyName!>"] isKindOfClass:[NSArray class]]){\n\t\tNSArray * <!VarName!>Dictionaries = dictionary[@"<!JsonKeyName!>"];\n\t\tNSMutableArray * <!VarName!>Items = [NSMutableArray array];\n\t\tfor(NSDictionary * <!VarName!>Dictionary in <!VarName!>Dictionaries){\n\t\t\t<!ElementType!> * <!VarName!>Item = [[<!ElementType!> alloc] initWithDictionary:<!VarName!>Dictionary];\n\t\t\t[<!VarName!>Items addObject:<!VarName!>Item];\n\t\t}\n\t\tself.<!VarName!> = <!VarName!>Items;\n\t}'
        }
      ]
    }
  }

  // Initialize with sample JSON when component mounts
  useEffect(() => {
    if (enterAction?.payload) {
      // If entering with JSON data, use it
      setJsonInput(JSON.stringify(enterAction.payload, null, 2))
    } else {
      // Default sample JSON
      const sampleJson = {
        name: "John Doe",
        age: 30,
        email: "john@example.com",
        address: {
          street: "123 Main St",
          city: "Anytown",
          zipCode: "12345"
        },
        phoneNumbers: [
          {
            type: "home",
            number: "555-1234"
          },
          {
            type: "work",
            number: "555-5678"
          }
        ],
        isActive: true
      }
      setJsonInput(JSON.stringify(sampleJson, null, 2))
    }
  }, [enterAction])

  // Utility functions
  const validateJSON = () => {
    if (!jsonInput.trim()) {
      showStatus('Please enter JSON data', 'info')
      return false
    }

    try {
      JSON.parse(jsonInput)
      showStatus('Valid JSON structure', 'success')
      return true
    } catch (error) {
      showStatus(`Invalid JSON: ${error.message}`, 'error')
      return false
    }
  }

  const showStatus = (message, type) => {
    setStatus({ message, type, visible: true })
    if (type === 'success') {
      setTimeout(() => setStatus(prev => ({ ...prev, visible: false })), 3000)
    }
  }

  const hideStatus = () => {
    setStatus(prev => ({ ...prev, visible: false }))
  }

  return (
    <div className="json-model-generator">
      <div className="header">
        <h1>JSON Model Generator</h1>
        <p>Convert JSON to model classes in multiple programming languages</p>
      </div>
      
      {/* Controls will be added in the next step */}
      <div className="controls">
        <div className="control-group">
          <label htmlFor="language">Target Language:</label>
          <select 
            id="language" 
            value={language} 
            onChange={(e) => setLanguage(e.target.value)}
          >
            {Object.entries(languageTemplates).map(([key, template]) => (
              <option key={key} value={key}>{template.displayName}</option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label htmlFor="className">Root Class Name:</label>
          <input 
            type="text" 
            id="className" 
            value={className}
            onChange={(e) => setClassName(e.target.value)}
            placeholder="Enter class name"
          />
        </div>

        <div className="control-group">
          <label htmlFor="classPrefix">Class Prefix:</label>
          <input 
            type="text" 
            id="classPrefix" 
            value={classPrefix}
            onChange={(e) => setClassPrefix(e.target.value)}
            placeholder="Optional prefix"
          />
        </div>

        <div className="control-group">
          <label htmlFor="parentClass">Parent Class:</label>
          <input 
            type="text" 
            id="parentClass" 
            value={parentClass}
            onChange={(e) => setParentClass(e.target.value)}
            placeholder="Optional parent class"
          />
        </div>

        <div className="checkbox-group">
          <input 
            type="checkbox" 
            id="includeConstructors" 
            checked={includeConstructors}
            onChange={(e) => setIncludeConstructors(e.target.checked)}
          />
          <label htmlFor="includeConstructors">Include Constructors</label>
        </div>

        <div className="checkbox-group">
          <input 
            type="checkbox" 
            id="includeUtilities" 
            checked={includeUtilities}
            onChange={(e) => setIncludeUtilities(e.target.checked)}
          />
          <label htmlFor="includeUtilities">Include Utility Methods</label>
        </div>
      </div>

      <div className="main-content">
        <div className="input-section">
          <h3 className="section-title">JSON Input</h3>
          <textarea 
            className="json-input" 
            value={jsonInput}
            onChange={(e) => {
              setJsonInput(e.target.value)
              hideStatus()
            }}
            placeholder="Paste your JSON here..."
          />
        </div>

        <div className="output-section">
          <h3 className="section-title">Generated Code</h3>
          <div className="output-container">
            <div className="output-tabs">
              <button 
                className={`tab ${activeTab === 'main' ? 'active' : ''}`}
                onClick={() => setActiveTab('main')}
              >
                Main Class
              </button>
              <button 
                className={`tab ${activeTab === 'additional' ? 'active' : ''}`}
                onClick={() => setActiveTab('additional')}
                style={{ display: generatedFiles.filter(f => !f.isMain).length > 0 ? 'block' : 'none' }}
              >
                Additional Classes
              </button>
            </div>
            <div className="output-content">
              <textarea 
                className="code-output" 
                readOnly 
                value={getDisplayCode()}
                placeholder="Generated code will appear here..."
              />
            </div>
          </div>
        </div>
      </div>

      <div className="actions">
        <button className="btn btn-primary" onClick={generateCode}>
          Generate Code
        </button>
        <button className="btn btn-secondary" onClick={copyToClipboard}>
          Copy to Clipboard
        </button>
        <button className="btn btn-secondary" onClick={clearAll}>
          Clear
        </button>
      </div>

      {status.visible && (
        <div className={`status ${status.type}`}>
          {status.message}
        </div>
      )}
    </div>
  )

  function getDisplayCode() {
    if (activeTab === 'main') {
      const mainFile = generatedFiles.find(file => file.isMain)
      return mainFile ? mainFile.code : ''
    } else if (activeTab === 'additional') {
      const additionalFiles = generatedFiles.filter(file => !file.isMain)
      const template = languageTemplates[language]
      return additionalFiles.map(file => 
        `// ${file.name}.${template.fileExtension}\n${file.code}`
      ).join('\n\n')
    }
    return ''
  }

  // Code generation functions
  function generateCode() {
    if (!validateJSON()) {
      return
    }

    try {
      const jsonData = JSON.parse(jsonInput)
      const template = languageTemplates[language]
      
      if (!template) {
        showStatus('Language template not found', 'error')
        return
      }

      const files = []
      const mainClassName = classPrefix + className
      
      generateClassFromJSON(mainClassName, jsonData, template, {
        classPrefix,
        parentClass,
        includeConstructors,
        includeUtilities
      }, files)

      if (files.length > 0) {
        setGeneratedFiles(files)
        showStatus(`Generated ${files.length} file(s) successfully`, 'success')
      } else {
        showStatus('No files generated', 'error')
      }

    } catch (error) {
      showStatus(`Generation error: ${error.message}`, 'error')
    }
  }

  function generateClassFromJSON(className, jsonData, template, options, files) {
    const properties = []
    const nestedClasses = []

    // Process each property in the JSON
    for (const [key, value] of Object.entries(jsonData)) {
      const property = createProperty(key, value, template, options, nestedClasses)
      if (property) {
        properties.push(property)
      }
    }

    // Generate the main class
    const classCode = generateClassCode(className, properties, template, options)
    files.push({
      name: className,
      code: classCode,
      isMain: true
    })

    // Generate nested classes
    nestedClasses.forEach(nestedClass => {
      const nestedClassCode = generateClassCode(nestedClass.className, nestedClass.properties, template, options)
      files.push({
        name: nestedClass.className,
        code: nestedClassCode,
        isMain: false
      })
    })
  }

  function createProperty(key, value, template, options, nestedClasses) {
    const varName = toValidVariableName(key)
    let varType = ''
    let isCustomClass = false
    let isArray = false
    let elementsType = ''

    if (Array.isArray(value)) {
      isArray = true
      if (value.length > 0) {
        const firstElement = value[0]
        if (typeof firstElement === 'object' && firstElement !== null) {
          // Array of custom objects
          elementsType = options.classPrefix + capitalizeFirstLetter(singularize(varName))
          varType = template.arrayType.replace('<!ElementType!>', elementsType)
          isCustomClass = true

          // Create nested class for array elements
          const nestedProperties = []
          const allKeys = new Set()
          
          // Collect all possible keys from array elements
          value.forEach(item => {
            if (typeof item === 'object' && item !== null) {
              Object.keys(item).forEach(k => allKeys.add(k))
            }
          })

          // Create properties for the nested class
          allKeys.forEach(nestedKey => {
            const sampleValue = value.find(item => item && item[nestedKey] !== undefined)?.[nestedKey]
            if (sampleValue !== undefined) {
              const nestedProperty = createProperty(nestedKey, sampleValue, template, options, nestedClasses)
              if (nestedProperty) {
                nestedProperties.push(nestedProperty)
              }
            }
          })

          nestedClasses.push({
            className: elementsType,
            properties: nestedProperties
          })
        } else {
          // Array of primitive types
          const primitiveType = getPrimitiveType(firstElement, template)
          varType = template.arrayType.replace('<!ElementType!>', primitiveType)
        }
      } else {
        // Empty array
        varType = template.arrayType.replace('<!ElementType!>', template.dataTypes.stringType)
      }
    } else if (typeof value === 'object' && value !== null) {
      // Custom object
      isCustomClass = true
      varType = options.classPrefix + capitalizeFirstLetter(varName)
      
      // Create nested class
      const nestedProperties = []
      for (const [nestedKey, nestedValue] of Object.entries(value)) {
        const nestedProperty = createProperty(nestedKey, nestedValue, template, options, nestedClasses)
        if (nestedProperty) {
          nestedProperties.push(nestedProperty)
        }
      }

      nestedClasses.push({
        className: varType,
        properties: nestedProperties
      })
    } else {
      // Primitive type
      varType = getPrimitiveType(value, template)
    }

    return {
      jsonName: key,
      varName: varName,
      varType: varType,
      isCustomClass: isCustomClass,
      isArray: isArray,
      elementsType: elementsType,
      sampleValue: value
    }
  }

  function generateClassCode(className, properties, template, options) {
    let code = template.staticImports + '\n'
    
    // Model definition
    let modelDef = template.modelDefinition.replace('<!ModelName!>', className)
    if (options.parentClass && template.modelDefinitionWithParent) {
      modelDef = template.modelDefinitionWithParent
        .replace('<!ModelName!>', className)
        .replace('<!ParentClass!>', options.parentClass)
    }
    code += modelDef + ' {\n'

    // Properties
    properties.forEach(prop => {
      const propDef = template.instanceVarDefinition
        .replace('<!VarName!>', prop.varName)
        .replace('<!VarType!>', prop.varType)
        .replace('<!JsonKeyName!>', prop.jsonName)
      code += propDef
    })

    // Constructors
    if (options.includeConstructors && template.constructors) {
      template.constructors.forEach(constructor => {
        code += '\n'
        if (constructor.comment) {
          code += constructor.comment + '\n'
        }
        code += constructor.signature.replace('<!ModelName!>', className) + ' '
        code += constructor.bodyStart

        if (constructor.body) {
          code += constructor.body
        }

        properties.forEach(prop => {
          let fetchCode = ''
          if (prop.isArray && prop.isCustomClass) {
            fetchCode = constructor.fetchArrayOfCustomTypePropertyFromMap || ''
          } else if (prop.isCustomClass) {
            fetchCode = constructor.fetchCustomTypePropertyFromMap || ''
          } else {
            fetchCode = constructor.fetchBasicTypePropertyFromMap || ''
          }

          if (fetchCode) {
            fetchCode = fetchCode
              .replace(/<!VarName!>/g, prop.varName)
              .replace(/<!VarType!>/g, prop.varType)
              .replace(/<!JsonKeyName!>/g, prop.jsonName)
              .replace(/<!ElementType!>/g, prop.elementsType)
              .replace(/<!ModelName!>/g, className)
            code += fetchCode
          }
        })

        if (constructor.returnStatement) {
          code += constructor.returnStatement
        }
        code += constructor.bodyEnd
      })
    }

    // Utility methods
    if (options.includeUtilities && template.utilityMethods) {
      template.utilityMethods.forEach(method => {
        code += '\n'
        if (method.comment) {
          code += method.comment + '\n'
        }
        code += method.signature + ' '
        code += method.bodyStart

        if (method.body) {
          code += method.body
        }

        properties.forEach(prop => {
          let methodCode = ''
          if (prop.isArray && prop.isCustomClass) {
            methodCode = method.forEachArrayOfCustomTypeProperty || ''
          } else if (prop.isCustomClass) {
            methodCode = method.forEachCustomTypeProperty || ''
          } else {
            methodCode = method.forEachProperty || ''
          }

          if (methodCode) {
            methodCode = methodCode
              .replace(/<!VarName!>/g, prop.varName)
              .replace(/<!VarType!>/g, prop.varType)
              .replace(/<!JsonKeyName!>/g, prop.jsonName)
              .replace(/<!ElementType!>/g, prop.elementsType)
            code += methodCode
          }
        })

        if (method.returnStatement) {
          code += method.returnStatement
        }
        code += method.bodyEnd
      })
    }

    code += template.modelEnd
    return code
  }

  function getPrimitiveType(value, template) {
    const dataTypes = template.dataTypes
    
    if (typeof value === 'string') {
      return dataTypes.stringType
    } else if (typeof value === 'boolean') {
      return dataTypes.boolType
    } else if (typeof value === 'number') {
      if (Number.isInteger(value)) {
        return dataTypes.intType
      } else {
        return dataTypes.doubleType
      }
    }
    
    return dataTypes.stringType // default
  }

  function toValidVariableName(name) {
    // Convert to camelCase and remove invalid characters
    return name.replace(/[^a-zA-Z0-9]/g, '_')
              .replace(/_([a-z])/g, (match, letter) => letter.toUpperCase())
              .replace(/^[A-Z]/, letter => letter.toLowerCase())
  }

  function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1)
  }

  function singularize(word) {
    // Simple singularization - can be improved
    if (word.endsWith('ies')) {
      return word.slice(0, -3) + 'y'
    } else if (word.endsWith('s')) {
      return word.slice(0, -1)
    }
    return word
  }

  function copyToClipboard() {
    const code = getDisplayCode()
    navigator.clipboard.writeText(code).then(() => {
      showStatus('Code copied to clipboard', 'success')
    }).catch(() => {
      showStatus('Failed to copy code', 'error')
    })
  }

  function clearAll() {
    setJsonInput('')
    setClassName('RootClass')
    setClassPrefix('')
    setParentClass('')
    setGeneratedFiles([])
    hideStatus()
  }
}