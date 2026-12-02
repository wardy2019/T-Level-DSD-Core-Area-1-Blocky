((root, factory) => {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.TLevelPythonControls = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, () => {
  'use strict';

  const MAX_BRANCHES = 100;

  function hasInput(block, name) {
    return typeof block.getInput === 'function' && Boolean(block.getInput(name));
  }

  function branchIndexes(block) {
    const indexes = new Set([0]);

    // The live input list is Blockly's rendered block shape after the mutator
    // has composed. Reading it avoids private mutation counters and therefore
    // cannot retain branches that the learner has removed.
    if (Array.isArray(block.inputList)) {
      for (const input of block.inputList) {
        const match = /^(?:IF|DO)(\d+)$/.exec(input?.name || '');
        if (match) indexes.add(Number(match[1]));
      }
    }

    // getInput is retained as a compatibility path for Blockly builds whose
    // inputList is not exposed by a renderer.
    if (typeof block.getInput === 'function') {
      for (let index = 1; index <= MAX_BRANCHES; index += 1) {
        if (!hasInput(block, `IF${index}`) && !hasInput(block, `DO${index}`)) break;
        indexes.add(index);
      }
    }

    return [...indexes].sort((a, b) => a - b);
  }

  function hasElseBranch(block) {
    if (typeof block.getInput === 'function') return hasInput(block, 'ELSE');
    return Boolean(block.elseCount_ ?? block.elseCount ?? 0);
  }

  function suiteOrPass(code, generator) {
    if (code) return code.endsWith('\n') ? code : `${code}\n`;
    const pass = generator.PASS || '    pass\n';
    return pass.endsWith('\n') ? pass : `${pass}\n`;
  }

  /**
   * Generates Python for Blockly's standard controls_if block.
   *
   * Branches are discovered exclusively from the block's composed live inputs,
   * not private mutation counters. This keeps generation correct immediately
   * after the mutator adds, removes or reorders ELSE IF / ELSE arms.
   */
  function generate(block, generator, orderNone) {
    const none = orderNone ?? generator.ORDER_NONE ?? 99;
    const indexes = branchIndexes(block);
    let code = '';

    for (const index of indexes) {
      const condition = generator.valueToCode(block, `IF${index}`, none) || 'False';
      const suite = suiteOrPass(generator.statementToCode(block, `DO${index}`), generator);
      code += `${index === 0 ? 'if' : 'elif'} ${condition}:\n${suite}`;
    }

    if (hasElseBranch(block)) {
      const suite = suiteOrPass(generator.statementToCode(block, 'ELSE'), generator);
      code += `else:\n${suite}`;
    }

    return code;
  }

  function install(pythonGenerator, orderNone) {
    if (!pythonGenerator?.forBlock) {
      throw new Error('The Blockly Python generator is unavailable.');
    }
    pythonGenerator.forBlock.controls_if = (block, generator) => generate(block, generator, orderNone);
  }

  return Object.freeze({ branchIndexes, generate, install });
});
