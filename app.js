(() => {
  'use strict';

  const STORAGE_KEY = 'tlevel-blockly-workspace-v1';
  const blocklyHost = document.getElementById('blockly-div');
  const codeOutput = document.getElementById('python-output');
  const codeStatus = document.getElementById('code-status');
  const savedState = document.getElementById('saved-state');
  const toast = document.getElementById('toast');

  if (!window.Blockly || !(window.python?.pythonGenerator || window.Blockly.Python)) {
    blocklyHost.setAttribute('aria-busy', 'false');
    blocklyHost.innerHTML = `
      <div class="noscript-message" role="alert">
        <strong>The Blockly editor could not load.</strong><br>
        Check your internet connection, then refresh this page.
      </div>`;
    codeStatus.textContent = 'Blockly needs an internet connection when the page first opens.';
    return;
  }

  const Blockly = window.Blockly;
  const pythonGenerator = window.python?.pythonGenerator || Blockly.Python;
  const pythonOrder = window.python?.Order || {};

  if (!window.TLevelPythonControls) {
    throw new Error('The rebuilt Blockly/Python controls integration did not load.');
  }
  window.TLevelPythonControls.install(
    pythonGenerator,
    pythonOrder.NONE ?? pythonGenerator.ORDER_NONE
  );

  blocklyHost.textContent = '';
  blocklyHost.setAttribute('aria-busy', 'false');

  Blockly.common.defineBlocksWithJsonArray([
    {
      type: 'tlevel_input_text',
      message0: 'ask for text %1',
      args0: [
        {
          type: 'input_value',
          name: 'PROMPT',
          check: 'String'
        }
      ],
      output: 'String',
      colour: 188,
      tooltip: 'Ask the user to enter text.',
      helpUrl: ''
    },
    {
      type: 'tlevel_input_number',
      message0: 'ask for whole number %1',
      args0: [
        {
          type: 'input_value',
          name: 'PROMPT',
          check: 'String'
        }
      ],
      output: 'Number',
      colour: 188,
      tooltip: 'Ask the user to enter a whole number.',
      helpUrl: ''
    }
  ]);

  pythonGenerator.forBlock.tlevel_input_text = function inputText(block, generator) {
    const prompt = generator.valueToCode(block, 'PROMPT', pythonOrder.NONE ?? generator.ORDER_NONE) || "''";
    const order = pythonOrder.FUNCTION_CALL ?? generator.ORDER_FUNCTION_CALL;
    return [`input(${prompt})`, order];
  };

  pythonGenerator.forBlock.tlevel_input_number = function inputNumber(block, generator) {
    const prompt = generator.valueToCode(block, 'PROMPT', pythonOrder.NONE ?? generator.ORDER_NONE) || "''";
    const order = pythonOrder.FUNCTION_CALL ?? generator.ORDER_FUNCTION_CALL;
    return [`int(input(${prompt}))`, order];
  };

  const toolbox = {
    kind: 'categoryToolbox',
    contents: [
      {
        kind: 'category',
        name: 'Logic',
        colour: '#24367f',
        contents: [
          { kind: 'block', type: 'controls_if' },
          { kind: 'block', type: 'logic_compare' },
          { kind: 'block', type: 'logic_operation' },
          { kind: 'block', type: 'logic_negate' },
          { kind: 'block', type: 'logic_boolean' },
          { kind: 'block', type: 'logic_null' },
          { kind: 'block', type: 'logic_ternary' }
        ]
      },
      {
        kind: 'category',
        name: 'Loops',
        colour: '#1f114c',
        contents: [
          {
            kind: 'block',
            type: 'controls_repeat_ext',
            inputs: {
              TIMES: { shadow: { type: 'math_number', fields: { NUM: 10 } } }
            }
          },
          { kind: 'block', type: 'controls_whileUntil' },
          {
            kind: 'block',
            type: 'controls_for',
            inputs: {
              FROM: { shadow: { type: 'math_number', fields: { NUM: 1 } } },
              TO: { shadow: { type: 'math_number', fields: { NUM: 10 } } },
              BY: { shadow: { type: 'math_number', fields: { NUM: 1 } } }
            }
          },
          { kind: 'block', type: 'controls_forEach' },
          { kind: 'block', type: 'controls_flow_statements' }
        ]
      },
      {
        kind: 'category',
        name: 'Maths',
        colour: '#007aa0',
        contents: [
          { kind: 'block', type: 'math_number', fields: { NUM: 0 } },
          {
            kind: 'block',
            type: 'math_arithmetic',
            inputs: {
              A: { shadow: { type: 'math_number', fields: { NUM: 1 } } },
              B: { shadow: { type: 'math_number', fields: { NUM: 1 } } }
            }
          },
          { kind: 'block', type: 'math_single', inputs: { NUM: { shadow: { type: 'math_number', fields: { NUM: 9 } } } } },
          { kind: 'block', type: 'math_trig', inputs: { NUM: { shadow: { type: 'math_number', fields: { NUM: 45 } } } } },
          { kind: 'block', type: 'math_constant' },
          { kind: 'block', type: 'math_number_property', inputs: { NUMBER_TO_CHECK: { shadow: { type: 'math_number', fields: { NUM: 0 } } } } },
          { kind: 'block', type: 'math_round', inputs: { NUM: { shadow: { type: 'math_number', fields: { NUM: 3.1 } } } } },
          { kind: 'block', type: 'math_modulo', inputs: { DIVIDEND: { shadow: { type: 'math_number', fields: { NUM: 64 } } }, DIVISOR: { shadow: { type: 'math_number', fields: { NUM: 10 } } } } },
          { kind: 'block', type: 'math_random_int', inputs: { FROM: { shadow: { type: 'math_number', fields: { NUM: 1 } } }, TO: { shadow: { type: 'math_number', fields: { NUM: 100 } } } } }
        ]
      },
      {
        kind: 'category',
        name: 'Text',
        colour: '#6f5a99',
        contents: [
          { kind: 'block', type: 'text' },
          { kind: 'block', type: 'text_join' },
          { kind: 'block', type: 'text_append' },
          { kind: 'block', type: 'text_length', inputs: { VALUE: { shadow: { type: 'text', fields: { TEXT: 'hello' } } } } },
          { kind: 'block', type: 'text_isEmpty', inputs: { VALUE: { shadow: { type: 'text', fields: { TEXT: '' } } } } },
          { kind: 'block', type: 'text_indexOf', inputs: { VALUE: { block: { type: 'variables_get' } }, FIND: { shadow: { type: 'text', fields: { TEXT: 'abc' } } } } },
          { kind: 'block', type: 'text_changeCase', inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: 'Hello' } } } } },
          { kind: 'block', type: 'text_trim', inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: ' hello ' } } } } }
        ]
      },
      {
        kind: 'category',
        name: 'Input / Output',
        colour: '#007f76',
        contents: [
          { kind: 'block', type: 'text_print', inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: 'Hello' } } } } },
          { kind: 'block', type: 'tlevel_input_text', inputs: { PROMPT: { shadow: { type: 'text', fields: { TEXT: 'Enter text: ' } } } } },
          { kind: 'block', type: 'tlevel_input_number', inputs: { PROMPT: { shadow: { type: 'text', fields: { TEXT: 'Enter a whole number: ' } } } } }
        ]
      },
      {
        kind: 'category',
        name: 'Lists',
        colour: '#a65a14',
        contents: [
          { kind: 'block', type: 'lists_create_empty' },
          { kind: 'block', type: 'lists_create_with' },
          { kind: 'block', type: 'lists_repeat', inputs: { NUM: { shadow: { type: 'math_number', fields: { NUM: 5 } } } } },
          { kind: 'block', type: 'lists_length' },
          { kind: 'block', type: 'lists_isEmpty' },
          { kind: 'block', type: 'lists_indexOf' },
          { kind: 'block', type: 'lists_getIndex' },
          { kind: 'block', type: 'lists_setIndex' }
        ]
      },
      { kind: 'sep' },
      { kind: 'category', name: 'Variables', colour: '#8a4e52', custom: 'VARIABLE' },
      { kind: 'category', name: 'Functions', colour: '#594a94', custom: 'PROCEDURE' }
    ]
  };

  const tLevelTheme = Blockly.Theme.defineTheme('tLevelTheme', {
    base: Blockly.Themes.Classic,
    componentStyles: {
      workspaceBackgroundColour: '#faf9fd',
      toolboxBackgroundColour: '#f1eef8',
      toolboxForegroundColour: '#1f114c',
      flyoutBackgroundColour: '#fcfbfe',
      flyoutForegroundColour: '#211d35',
      flyoutOpacity: 1,
      scrollbarColour: '#a796c8',
      scrollbarOpacity: 0.72,
      insertionMarkerColour: '#edd047',
      insertionMarkerOpacity: 0.45,
      cursorColour: '#b42318'
    },
    fontStyle: {
      family: 'Poppins, Arial, sans-serif',
      weight: '600',
      size: 11
    },
    startHats: true
  });

  const workspace = Blockly.inject(blocklyHost, {
    toolbox,
    theme: tLevelTheme,
    renderer: 'zelos',
    trashcan: true,
    sounds: false,
    collapse: true,
    comments: true,
    disable: true,
    maxBlocks: 250,
    move: {
      scrollbars: { horizontal: true, vertical: true },
      drag: true,
      wheel: true
    },
    zoom: {
      controls: true,
      wheel: true,
      startScale: 0.9,
      maxScale: 1.6,
      minScale: 0.45,
      scaleSpeed: 1.15,
      pinch: true
    },
    grid: {
      spacing: 24,
      length: 2,
      colour: '#d9e3ea',
      snap: true
    }
  });

  const EXAMPLES = {
    gym: `
      <xml xmlns="https://developers.google.com/blockly/xml">
        <variables>
          <variable id="age-var">age</variable>
          <variable id="membership-var">membership_active</variable>
        </variables>
        <block type="variables_set" x="40" y="36">
          <field name="VAR" id="age-var">age</field>
          <value name="VALUE"><shadow type="math_number"><field name="NUM">17</field></shadow></value>
          <next>
            <block type="variables_set">
              <field name="VAR" id="membership-var">membership_active</field>
              <value name="VALUE"><block type="logic_boolean"><field name="BOOL">TRUE</field></block></value>
              <next>
                <block type="controls_if">
                  <mutation else="1"></mutation>
                  <value name="IF0">
                    <block type="logic_operation">
                      <field name="OP">AND</field>
                      <value name="A">
                        <block type="logic_compare">
                          <field name="OP">GTE</field>
                          <value name="A"><block type="variables_get"><field name="VAR" id="age-var">age</field></block></value>
                          <value name="B"><shadow type="math_number"><field name="NUM">16</field></shadow></value>
                        </block>
                      </value>
                      <value name="B"><block type="variables_get"><field name="VAR" id="membership-var">membership_active</field></block></value>
                    </block>
                  </value>
                  <statement name="DO0">
                    <block type="text_print"><value name="TEXT"><shadow type="text"><field name="TEXT">Access granted</field></shadow></value></block>
                  </statement>
                  <statement name="ELSE">
                    <block type="text_print"><value name="TEXT"><shadow type="text"><field name="TEXT">Access denied</field></shadow></value></block>
                  </statement>
                </block>
              </next>
            </block>
          </next>
        </block>
      </xml>`,
    countdown: `
      <xml xmlns="https://developers.google.com/blockly/xml">
        <variables><variable id="count-var">count</variable></variables>
        <block type="variables_set" x="40" y="36">
          <field name="VAR" id="count-var">count</field>
          <value name="VALUE"><shadow type="math_number"><field name="NUM">5</field></shadow></value>
          <next>
            <block type="controls_whileUntil">
              <field name="MODE">WHILE</field>
              <value name="BOOL">
                <block type="logic_compare">
                  <field name="OP">GT</field>
                  <value name="A"><block type="variables_get"><field name="VAR" id="count-var">count</field></block></value>
                  <value name="B"><shadow type="math_number"><field name="NUM">0</field></shadow></value>
                </block>
              </value>
              <statement name="DO">
                <block type="text_print">
                  <value name="TEXT"><block type="variables_get"><field name="VAR" id="count-var">count</field></block></value>
                  <next>
                    <block type="math_change">
                      <field name="VAR" id="count-var">count</field>
                      <value name="DELTA"><shadow type="math_number"><field name="NUM">-1</field></shadow></value>
                    </block>
                  </next>
                </block>
              </statement>
              <next>
                <block type="text_print"><value name="TEXT"><shadow type="text"><field name="TEXT">Go!</field></shadow></value></block>
              </next>
            </block>
          </next>
        </block>
      </xml>`,
    shopping: `
      <xml xmlns="https://developers.google.com/blockly/xml">
        <variables>
          <variable id="total-var">total</variable>
          <variable id="price-var">price</variable>
        </variables>
        <block type="variables_set" x="40" y="36">
          <field name="VAR" id="total-var">total</field>
          <value name="VALUE"><shadow type="math_number"><field name="NUM">0</field></shadow></value>
          <next>
            <block type="controls_forEach">
              <field name="VAR" id="price-var">price</field>
              <value name="LIST">
                <block type="lists_create_with">
                  <mutation items="3"></mutation>
                  <value name="ADD0"><shadow type="math_number"><field name="NUM">12.5</field></shadow></value>
                  <value name="ADD1"><shadow type="math_number"><field name="NUM">8</field></shadow></value>
                  <value name="ADD2"><shadow type="math_number"><field name="NUM">4.5</field></shadow></value>
                </block>
              </value>
              <statement name="DO">
                <block type="variables_set">
                  <field name="VAR" id="total-var">total</field>
                  <value name="VALUE">
                    <block type="math_arithmetic">
                      <field name="OP">ADD</field>
                      <value name="A"><block type="variables_get"><field name="VAR" id="total-var">total</field></block></value>
                      <value name="B"><block type="variables_get"><field name="VAR" id="price-var">price</field></block></value>
                    </block>
                  </value>
                </block>
              </statement>
              <next>
                <block type="text_print"><value name="TEXT"><block type="variables_get"><field name="VAR" id="total-var">total</field></block></value></block>
              </next>
            </block>
          </next>
        </block>
      </xml>`,
    blank: '<xml xmlns="https://developers.google.com/blockly/xml"></xml>'
  };

  let saveTimer;
  let toastTimer;
  let codeFrame;

  function parseXml(xmlText) {
    if (Blockly.utils?.xml?.textToDom) return Blockly.utils.xml.textToDom(xmlText);
    return Blockly.Xml.textToDom(xmlText);
  }

  function loadXml(xmlText) {
    Blockly.Events.disable();
    try {
      workspace.clear();
      Blockly.Xml.domToWorkspace(parseXml(xmlText), workspace);
    } finally {
      Blockly.Events.enable();
    }
    workspace.clearUndo();
    workspace.scrollCenter();
    updateCode();
    saveWorkspace();
    updateUndoButtons();
  }

  function getCode() {
    try {
      return pythonGenerator.workspaceToCode(workspace).trimEnd();
    } catch (error) {
      console.error('Python generation failed:', error);
      return '# Python could not be generated. Check that every block is connected correctly.';
    }
  }

  function updateCode() {
    const code = getCode();
    codeOutput.firstElementChild.textContent = code || '# Add blocks on the left to generate Python.';
    const blockCount = workspace.getAllBlocks(false).length;
    codeStatus.textContent = blockCount === 0
      ? 'Add blocks to begin building an algorithm.'
      : `${blockCount} block${blockCount === 1 ? '' : 's'} translated into Python.`;
  }

  function scheduleCodeUpdate() {
    window.cancelAnimationFrame(codeFrame);
    codeFrame = window.requestAnimationFrame(updateCode);
  }

  function saveWorkspace() {
    try {
      const state = Blockly.serialization.workspaces.save(workspace);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      savedState.textContent = 'Saved on this device';
    } catch (error) {
      console.warn('Workspace could not be saved:', error);
      savedState.textContent = 'Local save unavailable';
    }
  }

  function restoreWorkspace() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return false;
      Blockly.serialization.workspaces.load(JSON.parse(saved), workspace);
      workspace.clearUndo();
      savedState.textContent = 'Restored from this device';
      return true;
    } catch (error) {
      console.warn('Saved workspace could not be restored:', error);
      localStorage.removeItem(STORAGE_KEY);
      return false;
    }
  }

  function updateUndoButtons() {
    const undoStack = workspace.getUndoStack?.() || workspace.undoStack_ || [];
    const redoStack = workspace.getRedoStack?.() || workspace.redoStack_ || [];
    document.getElementById('undo-button').disabled = undoStack.length === 0;
    document.getElementById('redo-button').disabled = redoStack.length === 0;
  }

  function showToast(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2800);
  }

  async function copyPython() {
    const code = getCode();
    if (!code) {
      showToast('Add some blocks before copying Python.');
      return;
    }
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const helper = document.createElement('textarea');
      helper.value = code;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      document.execCommand('copy');
      helper.remove();
    }
    showToast('Python copied to the clipboard.');
  }

  function downloadPython() {
    const code = getCode();
    if (!code) {
      showToast('Add some blocks before downloading Python.');
      return;
    }
    const blob = new Blob([`${code}\n`], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'visual_algorithm.py';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Python file downloaded.');
  }

  workspace.addChangeListener((event) => {
    // Mutator composition can finish across a short sequence of Blockly UI and
    // model events. Regenerate after every event on the next animation frame so
    // Python always reflects the final IF / ELSE IF / ELSE shape.
    scheduleCodeUpdate();
    updateUndoButtons();
    if (event.isUiEvent) return;
    savedState.textContent = 'Saving…';
    clearTimeout(saveTimer);
    saveTimer = window.setTimeout(saveWorkspace, 350);
  });

  document.getElementById('load-example').addEventListener('click', () => {
    const selected = document.getElementById('example-select').value;
    const hasBlocks = workspace.getAllBlocks(false).length > 0;
    if (hasBlocks && !window.confirm('Replace the current workspace with this starter example?')) return;
    loadXml(EXAMPLES[selected]);
    showToast(selected === 'blank' ? 'Blank workspace loaded.' : 'Starter example loaded.');
  });

  document.getElementById('copy-code').addEventListener('click', copyPython);
  document.getElementById('download-code').addEventListener('click', downloadPython);

  document.getElementById('undo-button').addEventListener('click', () => {
    workspace.undo(false);
    workspace.highlightBlock(null);
  });

  document.getElementById('redo-button').addEventListener('click', () => {
    workspace.undo(true);
    workspace.highlightBlock(null);
  });

  document.getElementById('reset-workspace').addEventListener('click', () => {
    if (workspace.getAllBlocks(false).length === 0) {
      showToast('The workspace is already clear.');
      return;
    }
    if (!window.confirm('Clear every block from the workspace? This cannot be undone after the page is closed.')) return;
    workspace.clear();
    localStorage.removeItem(STORAGE_KEY);
    workspace.clearUndo();
    updateCode();
    updateUndoButtons();
    savedState.textContent = 'Workspace cleared';
    showToast('Workspace cleared.');
  });

  const helpButton = document.getElementById('help-button');
  const helpPanel = document.getElementById('help-panel');
  helpButton.addEventListener('click', () => {
    const isOpen = helpButton.getAttribute('aria-expanded') === 'true';
    helpButton.setAttribute('aria-expanded', String(!isOpen));
    helpPanel.hidden = isOpen;
  });

  window.addEventListener('pagehide', saveWorkspace);
  window.addEventListener('offline', () => showToast('You are offline. Existing blocks still work, and changes remain saved on this device.'));
  window.addEventListener('online', () => showToast('Connection restored.'));

  const resizeWorkspace = () => Blockly.svgResize(workspace);
  if ('ResizeObserver' in window) {
    new ResizeObserver(resizeWorkspace).observe(blocklyHost);
  }
  window.addEventListener('resize', resizeWorkspace);

  if (!restoreWorkspace()) {
    loadXml(EXAMPLES.gym);
  } else {
    updateCode();
    updateUndoButtons();
  }

  window.setTimeout(() => {
    resizeWorkspace();
    workspace.scrollCenter();
  }, 0);
})();
