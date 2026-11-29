(function (Scratch) {
  'use strict';

  if (!Scratch.extensions.unsandboxed) {
    throw new Error('This extension must run unsandboxed to display popup menus and manage dynamic state.');
  }

  class StructsExtension {
    constructor() {
      /** @type {Record<string, string[]>} */
      this.structs = {};
      /** @type {Record<string, { type: string, values: Record<string, any> }>} */
      this.objects = {};
      /** @type {Record<string, { elementType: string, items: any[] }>} */
      this.lists = {};

      if (Scratch.vm && Scratch.vm.runtime) {
        Scratch.vm.runtime.on('PROJECT_LOADED', () => {
          this._loadFromProject();
        });
      }
    }

    getInfo() {
      return {
        id: 'structsExtension',
        name: 'Structs',
        color1: '#4C97FF',
        color2: '#3373CC',
        color3: '#2E62AD',
        blocks: [
          {
            blockType: Scratch.BlockType.BUTTON,
            text: 'Make a Struct',
            func: 'openMakeStructModal'
          },
          {
            blockType: Scratch.BlockType.BUTTON,
            text: 'Make an Object',
            func: 'openMakeObjectModal'
          },
          {
            blockType: Scratch.BlockType.BUTTON,
            text: 'Make a List',
            func: 'openMakeListModal'
          },
          '---',
          // --- Object Reporters & Commands ---
          {
            opcode: 'getParameter',
            blockType: Scratch.BlockType.REPORTER,
            text: '[PARAM] of [OBJ]',
            arguments: {
              PARAM: {
                type: Scratch.ArgumentType.STRING,
                menu: 'parameterMenu'
              },
              OBJ: {
                type: Scratch.ArgumentType.STRING,
                menu: 'objectMenu'
              }
            }
          },
          {
            opcode: 'typeOf',
            blockType: Scratch.BlockType.REPORTER,
            text: 'type of [OBJ]',
            arguments: {
              OBJ: {
                type: Scratch.ArgumentType.STRING,
                menu: 'objectMenu'
              }
            }
          },
          {
            opcode: 'replaceType',
            blockType: Scratch.BlockType.COMMAND,
            text: 'replace type of [OBJ] to [STRUCT]',
            arguments: {
              OBJ: {
                type: Scratch.ArgumentType.STRING,
                menu: 'objectMenu'
              },
              STRUCT: {
                type: Scratch.ArgumentType.STRING,
                menu: 'structMenu'
              }
            }
          },
          {
            opcode: 'setObjectValues',
            blockType: Scratch.BlockType.COMMAND,
            text: 'set [OBJ] to [VALUES]',
            arguments: {
              OBJ: {
                type: Scratch.ArgumentType.STRING,
                menu: 'objectMenu'
              },
              VALUES: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: '10, 20'
              }
            }
          },
          {
            opcode: 'setParameter',
            blockType: Scratch.BlockType.COMMAND,
            text: 'set [PARAM] of [OBJ] to [VALUE]',
            arguments: {
              PARAM: {
                type: Scratch.ArgumentType.STRING,
                menu: 'parameterMenu'
              },
              OBJ: {
                type: Scratch.ArgumentType.STRING,
                menu: 'objectMenu'
              },
              VALUE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: '0'
              }
            }
          },
          {
            opcode: 'changeParameter',
            blockType: Scratch.BlockType.COMMAND,
            text: 'change [PARAM] of [OBJ] by [VALUE]',
            arguments: {
              PARAM: {
                type: Scratch.ArgumentType.STRING,
                menu: 'parameterMenu'
              },
              OBJ: {
                type: Scratch.ArgumentType.STRING,
                menu: 'objectMenu'
              },
              VALUE: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              }
            }
          },
          {
            opcode: 'copyValue',
            blockType: Scratch.BlockType.COMMAND,
            text: 'copy value from [OBJ1] to [OBJ2] both of type [STRUCT]',
            arguments: {
              OBJ1: {
                type: Scratch.ArgumentType.STRING,
                menu: 'objectMenu'
              },
              OBJ2: {
                type: Scratch.ArgumentType.STRING,
                menu: 'objectMenu'
              },
              STRUCT: {
                type: Scratch.ArgumentType.STRING,
                menu: 'structMenu'
              }
            }
          },
          '---',
          // --- Struct-Only List Blocks ---
          {
            opcode: 'addToList',
            blockType: Scratch.BlockType.COMMAND,
            text: 'add [ITEM] to [LIST]',
            arguments: {
              ITEM: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: '10, 20'
              },
              LIST: {
                type: Scratch.ArgumentType.STRING,
                menu: 'listMenu'
              }
            }
          },
          {
            opcode: 'insertInList',
            blockType: Scratch.BlockType.COMMAND,
            text: 'insert [ITEM] at [INDEX] of [LIST]',
            arguments: {
              ITEM: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: '10, 20'
              },
              INDEX: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              },
              LIST: {
                type: Scratch.ArgumentType.STRING,
                menu: 'listMenu'
              }
            }
          },
          {
            opcode: 'replaceInList',
            blockType: Scratch.BlockType.COMMAND,
            text: 'replace item [INDEX] of [LIST] with [ITEM]',
            arguments: {
              INDEX: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              },
              LIST: {
                type: Scratch.ArgumentType.STRING,
                menu: 'listMenu'
              },
              ITEM: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: '10, 20'
              }
            }
          },
          {
            opcode: 'deleteFromList',
            blockType: Scratch.BlockType.COMMAND,
            text: 'delete [INDEX] of [LIST]',
            arguments: {
              INDEX: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              },
              LIST: {
                type: Scratch.ArgumentType.STRING,
                menu: 'listMenu'
              }
            }
          },
          {
            opcode: 'deleteAllOfList',
            blockType: Scratch.BlockType.COMMAND,
            text: 'delete all of [LIST]',
            arguments: {
              LIST: {
                type: Scratch.ArgumentType.STRING,
                menu: 'listMenu'
              }
            }
          },
          {
            opcode: 'copyListItemToObject',
            blockType: Scratch.BlockType.COMMAND,
            text: 'copy item [INDEX] of [LIST] to [OBJ]',
            arguments: {
              INDEX: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              },
              LIST: {
                type: Scratch.ArgumentType.STRING,
                menu: 'listMenu'
              },
              OBJ: {
                type: Scratch.ArgumentType.STRING,
                menu: 'objectMenu'
              }
            }
          },
          {
            opcode: 'setListItemParameter',
            blockType: Scratch.BlockType.COMMAND,
            text: 'set [PARAM] of item [INDEX] of [LIST] to [VALUE]',
            arguments: {
              PARAM: {
                type: Scratch.ArgumentType.STRING,
                menu: 'parameterMenu'
              },
              INDEX: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              },
              LIST: {
                type: Scratch.ArgumentType.STRING,
                menu: 'listMenu'
              },
              VALUE: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: '0'
              }
            }
          },
          {
            opcode: 'changeListItemParameter',
            blockType: Scratch.BlockType.COMMAND,
            text: 'change [PARAM] of item [INDEX] of [LIST] by [VALUE]',
            arguments: {
              PARAM: {
                type: Scratch.ArgumentType.STRING,
                menu: 'parameterMenu'
              },
              INDEX: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              },
              LIST: {
                type: Scratch.ArgumentType.STRING,
                menu: 'listMenu'
              },
              VALUE: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              }
            }
          },
          {
            opcode: 'getListItemParameter',
            blockType: Scratch.BlockType.REPORTER,
            text: '[PARAM] of item [INDEX] of [LIST]',
            arguments: {
              PARAM: {
                type: Scratch.ArgumentType.STRING,
                menu: 'parameterMenu'
              },
              INDEX: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              },
              LIST: {
                type: Scratch.ArgumentType.STRING,
                menu: 'listMenu'
              }
            }
          },
          {
            opcode: 'itemOfList',
            blockType: Scratch.BlockType.REPORTER,
            text: 'item [INDEX] of [LIST]',
            arguments: {
              INDEX: {
                type: Scratch.ArgumentType.NUMBER,
                defaultValue: 1
              },
              LIST: {
                type: Scratch.ArgumentType.STRING,
                menu: 'listMenu'
              }
            }
          },
          {
            opcode: 'lengthOfList',
            blockType: Scratch.BlockType.REPORTER,
            text: 'length of [LIST]',
            arguments: {
              LIST: {
                type: Scratch.ArgumentType.STRING,
                menu: 'listMenu'
              }
            }
          },
          {
            opcode: 'elementTypeOfList',
            blockType: Scratch.BlockType.REPORTER,
            text: 'struct type of [LIST]',
            arguments: {
              LIST: {
                type: Scratch.ArgumentType.STRING,
                menu: 'listMenu'
              }
            }
          },
          {
            opcode: 'listContains',
            blockType: Scratch.BlockType.BOOLEAN,
            text: '[LIST] contains object [ITEM]?',
            arguments: {
              LIST: {
                type: Scratch.ArgumentType.STRING,
                menu: 'listMenu'
              },
              ITEM: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'objName'
              }
            }
          }
        ],
        menus: {
          structMenu: {
            acceptReporters: true,
            items: '_getStructMenu'
          },
          objectMenu: {
            acceptReporters: true,
            items: '_getObjectMenu'
          },
          parameterMenu: {
            acceptReporters: true,
            items: '_getParameterMenu'
          },
          listMenu: {
            acceptReporters: true,
            items: '_getListMenu'
          }
        }
      };
    }

    // --- Dynamic Menus ---

    _getStructMenu() {
      const names = Object.keys(this.structs);
      return names.length > 0 ? names : [{ text: '(no structs)', value: '' }];
    }

    _getObjectMenu() {
      const names = Object.keys(this.objects);
      return names.length > 0 ? names : [{ text: '(no objects)', value: '' }];
    }

    _getListMenu() {
      const names = Object.keys(this.lists);
      return names.length > 0 ? names : [{ text: '(no lists)', value: '' }];
    }

    _getParameterMenu() {
      const paramSet = new Set();
      for (const structName of Object.keys(this.structs)) {
        for (const param of this.structs[structName]) {
          paramSet.add(param);
        }
      }
      const params = Array.from(paramSet);
      return params.length > 0 ? params : [{ text: '(no parameters)', value: '' }];
    }

    // --- State Persistence ---

    _refreshToolbox() {
      if (Scratch.vm && Scratch.vm.extensionManager) {
        Scratch.vm.extensionManager.refreshBlocks();
      }
      this._saveToProject();
    }

    _saveToProject() {
      if (Scratch.vm && Scratch.vm.runtime) {
        Scratch.vm.runtime.extensionStorage = Scratch.vm.runtime.extensionStorage || {};
        Scratch.vm.runtime.extensionStorage.structsExtension = {
          structs: this.structs,
          objects: this.objects,
          lists: this.lists
        };
      }
    }

    _loadFromProject() {
      if (
        Scratch.vm &&
        Scratch.vm.runtime &&
        Scratch.vm.runtime.extensionStorage &&
        Scratch.vm.runtime.extensionStorage.structsExtension
      ) {
        const data = Scratch.vm.runtime.extensionStorage.structsExtension;
        this.structs = data.structs || {};
        this.objects = data.objects || {};
        this.lists = data.lists || {};
        Scratch.vm.extensionManager.refreshBlocks();
      }
    }

    // --- Struct Validation & Coercion Helper ---

    /**
     * Coerces input strictly into the target struct type.
     * Accepts: An existing object name of matching type, comma-separated values, or a JSON string.
     */
    _coerceStruct(structName, rawInput) {
      const structParams = this.structs[structName];
      if (!structParams) return { valid: false };

      const inputStr = Scratch.Cast.toString(rawInput).trim();

      // Case A: Input is an existing Object of matching struct type
      if (Object.prototype.hasOwnProperty.call(this.objects, inputStr)) {
        const sourceObj = this.objects[inputStr];
        if (sourceObj.type !== structName) return { valid: false };

        const clonedValues = {};
        for (const param of structParams) {
          clonedValues[param] = Object.prototype.hasOwnProperty.call(sourceObj.values, param)
            ? sourceObj.values[param]
            : 0;
        }
        return { valid: true, value: clonedValues };
      }

      // Case B: Input is a JSON string
      if (inputStr.startsWith('{') && inputStr.endsWith('}')) {
        try {
          const parsed = JSON.parse(inputStr);
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            const structEntry = {};
            for (const param of structParams) {
              structEntry[param] = Object.prototype.hasOwnProperty.call(parsed, param)
                ? parsed[param]
                : 0;
            }
            return { valid: true, value: structEntry };
          }
        } catch (e) {
          return { valid: false };
        }
      }

      // Case C: Input is comma-separated values matching parameter order
      const parts = inputStr.split(',').map((item) => item.trim());
      const structEntry = {};
      for (let i = 0; i < structParams.length; i++) {
        if (i < parts.length && parts[i] !== '') {
          const numVal = Number(parts[i]);
          structEntry[structParams[i]] = !Number.isNaN(numVal) ? numVal : parts[i];
        } else {
          structEntry[structParams[i]] = 0;
        }
      }
      return { valid: true, value: structEntry };
    }

    // --- Custom Modal UI Helper ---

    _createModal(title, contentBuilder, onConfirm) {
      const existing = document.getElementById('tw-struct-modal-overlay');
      if (existing) existing.remove();

      const overlay = document.createElement('div');
      overlay.id = 'tw-struct-modal-overlay';
      Object.assign(overlay.style, {
        position: 'fixed',
        top: '0',
        left: '0',
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: '10000',
        fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif'
      });

      const modal = document.createElement('div');
      Object.assign(modal.style, {
        backgroundColor: '#ffffff',
        color: '#333333',
        borderRadius: '12px',
        width: '380px',
        maxWidth: '90%',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
      });

      const header = document.createElement('div');
      header.textContent = title;
      Object.assign(header.style, {
        backgroundColor: '#4C97FF',
        color: '#ffffff',
        padding: '14px 20px',
        fontSize: '16px',
        fontWeight: 'bold',
        textAlign: 'center'
      });

      const body = document.createElement('div');
      Object.assign(body.style, {
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px'
      });

      const errorMsg = document.createElement('div');
      Object.assign(errorMsg.style, {
        color: '#D93025',
        fontSize: '13px',
        display: 'none',
        fontWeight: 'bold'
      });

      const controls = contentBuilder(body);
      body.appendChild(errorMsg);

      const footer = document.createElement('div');
      Object.assign(footer.style, {
        padding: '12px 20px',
        backgroundColor: '#F9F9F9',
        display: 'flex',
        justifyContent: 'flex-end',
        gap: '10px',
        borderTop: '1px solid #E0E0E0'
      });

      const cancelBtn = document.createElement('button');
      cancelBtn.textContent = 'Cancel';
      Object.assign(cancelBtn.style, {
        padding: '8px 16px',
        borderRadius: '6px',
        border: '1px solid #CCCCCC',
        backgroundColor: '#FFFFFF',
        color: '#333333',
        fontWeight: 'bold',
        cursor: 'pointer'
      });
      cancelBtn.onclick = () => overlay.remove();

      const okBtn = document.createElement('button');
      okBtn.textContent = 'OK';
      Object.assign(okBtn.style, {
        padding: '8px 20px',
        borderRadius: '6px',
        border: 'none',
        backgroundColor: '#4C97FF',
        color: '#FFFFFF',
        fontWeight: 'bold',
        cursor: 'pointer'
      });

      const submit = () => {
        const err = onConfirm(controls);
        if (err) {
          errorMsg.textContent = err;
          errorMsg.style.display = 'block';
        } else {
          overlay.remove();
        }
      };

      okBtn.onclick = submit;
      overlay.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') submit();
        if (e.key === 'Escape') overlay.remove();
      });

      footer.appendChild(cancelBtn);
      footer.appendChild(okBtn);
      modal.appendChild(header);
      modal.appendChild(body);
      modal.appendChild(footer);
      overlay.appendChild(modal);
      document.body.appendChild(overlay);
    }

    _createField(parent, labelText, inputElement) {
      const wrapper = document.createElement('div');
      Object.assign(wrapper.style, {
        display: 'flex',
        flexDirection: 'column',
        gap: '6px'
      });

      const label = document.createElement('label');
      label.textContent = labelText;
      Object.assign(label.style, {
        fontSize: '13px',
        fontWeight: 'bold',
        color: '#575E75'
      });

      Object.assign(inputElement.style, {
        padding: '8px 10px',
        borderRadius: '6px',
        border: '1px solid #CCCCCC',
        backgroundColor: '#FFFFFF',
        color: '#333333',
        fontSize: '14px',
        outline: 'none',
        width: '100%',
        boxSizing: 'border-box'
      });

      wrapper.appendChild(label);
      wrapper.appendChild(inputElement);
      parent.appendChild(wrapper);
      return inputElement;
    }

    // --- Button Handlers ---

    openMakeStructModal() {
      this._createModal(
        'Make a Struct',
        (body) => {
          const nameInput = document.createElement('input');
          nameInput.type = 'text';
          nameInput.placeholder = 'e.g., Vector2';
          this._createField(body, 'Struct name', nameInput);

          const paramsInput = document.createElement('input');
          paramsInput.type = 'text';
          paramsInput.placeholder = 'e.g., x, y';
          this._createField(body, 'Parameters (separated by commas)', paramsInput);

          setTimeout(() => nameInput.focus(), 10);
          return { nameInput, paramsInput };
        },
        ({ nameInput, paramsInput }) => {
          const structName = nameInput.value.trim();
          if (!structName) return 'Please enter a struct name.';

          const rawParams = paramsInput.value
            .split(',')
            .map((p) => p.trim())
            .filter((p) => p.length > 0);

          if (rawParams.length === 0) {
            return 'Please enter at least one parameter.';
          }

          const uniqueParams = Array.from(new Set(rawParams));
          this.structs[structName] = uniqueParams;

          // Sync existing objects
          for (const objName of Object.keys(this.objects)) {
            if (this.objects[objName].type === structName) {
              const oldValues = this.objects[objName].values;
              const newValues = {};
              for (const param of uniqueParams) {
                newValues[param] = Object.prototype.hasOwnProperty.call(oldValues, param)
                  ? oldValues[param]
                  : 0;
              }
              this.objects[objName].values = newValues;
            }
          }

          // Sync existing struct lists
          for (const listName of Object.keys(this.lists)) {
            if (this.lists[listName].elementType === structName) {
              this.lists[listName].items = this.lists[listName].items.map((oldItem) => {
                const newItem = {};
                for (const param of uniqueParams) {
                  newItem[param] =
                    oldItem && Object.prototype.hasOwnProperty.call(oldItem, param)
                      ? oldItem[param]
                      : 0;
                }
                return newItem;
              });
            }
          }

          this._refreshToolbox();
          return null;
        }
      );
    }

    openMakeObjectModal() {
      const structNames = Object.keys(this.structs);
      if (structNames.length === 0) {
        alert('Create at least one Struct first using "Make a Struct"!');
        return;
      }

      this._createModal(
        'Make an Object',
        (body) => {
          const nameInput = document.createElement('input');
          nameInput.type = 'text';
          nameInput.placeholder = 'e.g., playerPos';
          this._createField(body, 'Object name', nameInput);

          const typeSelect = document.createElement('select');
          for (const sName of structNames) {
            const opt = document.createElement('option');
            opt.value = sName;
            opt.textContent = sName;
            opt.style.backgroundColor = '#FFFFFF';
            opt.style.color = '#333333';
            typeSelect.appendChild(opt);
          }
          this._createField(body, 'Choose type', typeSelect);

          setTimeout(() => nameInput.focus(), 10);
          return { nameInput, typeSelect };
        },
        ({ nameInput, typeSelect }) => {
          const objName = nameInput.value.trim();
          const chosenType = typeSelect.value;

          if (!objName) return 'Please enter an object name.';
          if (!chosenType || !this.structs[chosenType]) {
            return 'Please select a valid struct type.';
          }

          const initialValues = {};
          for (const param of this.structs[chosenType]) {
            initialValues[param] = 0;
          }

          this.objects[objName] = {
            type: chosenType,
            values: initialValues
          };

          this._refreshToolbox();
          return null;
        }
      );
    }

    openMakeListModal() {
      const structNames = Object.keys(this.structs);
      if (structNames.length === 0) {
        alert('Create at least one Struct first using "Make a Struct"!');
        return;
      }

      this._createModal(
        'Make a Struct List',
        (body) => {
          const nameInput = document.createElement('input');
          nameInput.type = 'text';
          nameInput.placeholder = 'e.g., activeEnemies';
          this._createField(body, 'List name', nameInput);

          const typeSelect = document.createElement('select');
          for (const sName of structNames) {
            const opt = document.createElement('option');
            opt.value = sName;
            opt.textContent = sName;
            opt.style.backgroundColor = '#FFFFFF';
            opt.style.color = '#333333';
            typeSelect.appendChild(opt);
          }
          this._createField(body, 'Choose struct type', typeSelect);

          setTimeout(() => nameInput.focus(), 10);
          return { nameInput, typeSelect };
        },
        ({ nameInput, typeSelect }) => {
          const listName = nameInput.value.trim();
          const chosenType = typeSelect.value;

          if (!listName) return 'Please enter a list name.';
          if (!chosenType || !this.structs[chosenType]) {
            return 'Please select a valid struct type.';
          }

          this.lists[listName] = {
            elementType: chosenType,
            items: []
          };

          this._refreshToolbox();
          return null;
        }
      );
    }

    // --- Object Block Execution Methods ---

    replaceType(args) {
      const objName = Scratch.Cast.toString(args.OBJ);
      const newStruct = Scratch.Cast.toString(args.STRUCT);

      if (!this.objects[objName] || !this.structs[newStruct]) return;

      const oldValues = this.objects[objName].values;
      const newValues = {};

      for (const param of this.structs[newStruct]) {
        newValues[param] = Object.prototype.hasOwnProperty.call(oldValues, param)
          ? oldValues[param]
          : 0;
      }

      this.objects[objName] = {
        type: newStruct,
        values: newValues
      };
    }

    setObjectValues(args) {
      const objName = Scratch.Cast.toString(args.OBJ);
      const rawString = Scratch.Cast.toString(args.VALUES);

      const obj = this.objects[objName];
      if (!obj || !this.structs[obj.type]) return;

      const params = this.structs[obj.type];
      const parts = rawString.split(',').map((item) => item.trim());

      for (let i = 0; i < params.length; i++) {
        if (i < parts.length && parts[i] !== '') {
          const numVal = Number(parts[i]);
          obj.values[params[i]] = !Number.isNaN(numVal) ? numVal : parts[i];
        } else {
          obj.values[params[i]] = 0;
        }
      }
    }

    setParameter(args) {
      const param = Scratch.Cast.toString(args.PARAM);
      const objName = Scratch.Cast.toString(args.OBJ);
      const value = args.VALUE;

      const obj = this.objects[objName];
      if (!obj || !Object.prototype.hasOwnProperty.call(obj.values, param)) return;

      obj.values[param] = value;
    }

    changeParameter(args) {
      const param = Scratch.Cast.toString(args.PARAM);
      const objName = Scratch.Cast.toString(args.OBJ);
      const delta = Scratch.Cast.toNumber(args.VALUE);

      const obj = this.objects[objName];
      if (!obj || !Object.prototype.hasOwnProperty.call(obj.values, param)) return;

      const current = Scratch.Cast.toNumber(obj.values[param]);
      obj.values[param] = current + delta;
    }

    copyValue(args) {
      const srcName = Scratch.Cast.toString(args.OBJ1);
      const destName = Scratch.Cast.toString(args.OBJ2);
      const expectedStruct = Scratch.Cast.toString(args.STRUCT);

      const srcObj = this.objects[srcName];
      const destObj = this.objects[destName];

      if (!srcObj || !destObj) return;
      if (srcObj.type !== expectedStruct || destObj.type !== expectedStruct) return;

      const params = this.structs[expectedStruct] || [];
      for (const param of params) {
        destObj.values[param] = srcObj.values[param];
      }
    }

    getParameter(args) {
      const param = Scratch.Cast.toString(args.PARAM);
      const objName = Scratch.Cast.toString(args.OBJ);

      const obj = this.objects[objName];
      if (!obj || !Object.prototype.hasOwnProperty.call(obj.values, param)) {
        return '';
      }
      return obj.values[param];
    }

    typeOf(args) {
      const objName = Scratch.Cast.toString(args.OBJ);
      const obj = this.objects[objName];
      return obj ? obj.type : '';
    }

    // --- Struct List Block Execution Methods ---

    addToList(args) {
      const listName = Scratch.Cast.toString(args.LIST);
      const list = this.lists[listName];
      if (!list) return;

      const coerced = this._coerceStruct(list.elementType, args.ITEM);
      if (!coerced.valid) return;

      list.items.push(coerced.value);
    }

    insertInList(args) {
      const listName = Scratch.Cast.toString(args.LIST);
      const list = this.lists[listName];
      if (!list) return;

      const index = Math.floor(Scratch.Cast.toNumber(args.INDEX)) - 1;
      if (index < 0 || index > list.items.length) return;

      const coerced = this._coerceStruct(list.elementType, args.ITEM);
      if (!coerced.valid) return;

      list.items.splice(index, 0, coerced.value);
    }

    replaceInList(args) {
      const listName = Scratch.Cast.toString(args.LIST);
      const list = this.lists[listName];
      if (!list) return;

      const index = Math.floor(Scratch.Cast.toNumber(args.INDEX)) - 1;
      if (index < 0 || index >= list.items.length) return;

      const coerced = this._coerceStruct(list.elementType, args.ITEM);
      if (!coerced.valid) return;

      list.items[index] = coerced.value;
    }

    deleteFromList(args) {
      const listName = Scratch.Cast.toString(args.LIST);
      const list = this.lists[listName];
      if (!list) return;

      const index = Math.floor(Scratch.Cast.toNumber(args.INDEX)) - 1;
      if (index < 0 || index >= list.items.length) return;

      list.items.splice(index, 1);
    }

    deleteAllOfList(args) {
      const listName = Scratch.Cast.toString(args.LIST);
      const list = this.lists[listName];
      if (!list) return;

      list.items = [];
    }

    copyListItemToObject(args) {
      const listName = Scratch.Cast.toString(args.LIST);
      const objName = Scratch.Cast.toString(args.OBJ);
      const list = this.lists[listName];
      const targetObj = this.objects[objName];

      if (!list || !targetObj) return;
      if (list.elementType !== targetObj.type) return;

      const index = Math.floor(Scratch.Cast.toNumber(args.INDEX)) - 1;
      if (index < 0 || index >= list.items.length) return;

      const item = list.items[index];
      const params = this.structs[targetObj.type] || [];
      for (const param of params) {
        targetObj.values[param] = item[param];
      }
    }

    setListItemParameter(args) {
      const param = Scratch.Cast.toString(args.PARAM);
      const listName = Scratch.Cast.toString(args.LIST);
      const list = this.lists[listName];
      if (!list) return;

      const index = Math.floor(Scratch.Cast.toNumber(args.INDEX)) - 1;
      if (index < 0 || index >= list.items.length) return;

      const item = list.items[index];
      if (!item || !Object.prototype.hasOwnProperty.call(item, param)) return;

      item[param] = args.VALUE;
    }

    changeListItemParameter(args) {
      const param = Scratch.Cast.toString(args.PARAM);
      const listName = Scratch.Cast.toString(args.LIST);
      const delta = Scratch.Cast.toNumber(args.VALUE);
      const list = this.lists[listName];
      if (!list) return;

      const index = Math.floor(Scratch.Cast.toNumber(args.INDEX)) - 1;
      if (index < 0 || index >= list.items.length) return;

      const item = list.items[index];
      if (!item || !Object.prototype.hasOwnProperty.call(item, param)) return;

      const current = Scratch.Cast.toNumber(item[param]);
      item[param] = current + delta;
    }

    getListItemParameter(args) {
      const param = Scratch.Cast.toString(args.PARAM);
      const listName = Scratch.Cast.toString(args.LIST);
      const list = this.lists[listName];
      if (!list) return '';

      const index = Math.floor(Scratch.Cast.toNumber(args.INDEX)) - 1;
      if (index < 0 || index >= list.items.length) return '';

      const item = list.items[index];
      if (!item || !Object.prototype.hasOwnProperty.call(item, param)) return '';

      return item[param];
    }

    itemOfList(args) {
      const listName = Scratch.Cast.toString(args.LIST);
      const list = this.lists[listName];
      if (!list) return '';

      const index = Math.floor(Scratch.Cast.toNumber(args.INDEX)) - 1;
      if (index < 0 || index >= list.items.length) return '';

      const item = list.items[index];
      return item ? JSON.stringify(item) : '';
    }

    lengthOfList(args) {
      const listName = Scratch.Cast.toString(args.LIST);
      const list = this.lists[listName];
      return list ? list.items.length : 0;
    }

    elementTypeOfList(args) {
      const listName = Scratch.Cast.toString(args.LIST);
      const list = this.lists[listName];
      return list ? list.elementType : '';
    }

    listContains(args) {
      const listName = Scratch.Cast.toString(args.LIST);
      const list = this.lists[listName];
      if (!list) return false;

      const coerced = this._coerceStruct(list.elementType, args.ITEM);
      if (!coerced.valid) return false;

      const targetJson = JSON.stringify(coerced.value);
      return list.items.some((entry) => JSON.stringify(entry) === targetJson);
    }
  }

  Scratch.extensions.register(new StructsExtension());
})(Scratch);
