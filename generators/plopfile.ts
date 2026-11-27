import type { ActionType, NodePlopAPI } from 'plop';

const routerInsertPoint = /(?<g1>\/\/ FORM ROUTES)/gv;

export default function (plop: NodePlopAPI): void {
  plop.setGenerator('form-page', {
    description: 'A page for a form with routing',
    prompts: [
      {
        type: 'input',
        name: 'url',
        message: 'URL for the form page?',
        validate: function(value: string) {
          return /.+/v.test(value)
            ? true
            : "url is required";
        }
      },
      {
        type: 'list',
        name: 'type',
        message: 'Template for the form page?',
        choices: [
          'custom',
          'text',
          'text-area',
          'checkbox',
          'radio',
          'character-count',
          'date',
          'file'
        ],
        default: 'custom'
      }
    ],
    actions: function (data): ActionType[] {
      const actions: ActionType[] = [];
      if (typeof data === 'object' && !Array.isArray(data) && 'type' in data && 'url' in data) {
        if (data.type === 'custom') {
          actions.push({
            type: 'modify',
            path: '../routes/formRouter.ts',
            pattern: routerInsertPoint,
            templateFile: '../generators/templates/router-custom.hbs'
          });
          actions.push({
            type: 'add',
            path: '../views/main/{{dashCase url}}.njk',
            templateFile: '../generators/templates/custom-form-page.hbs',
          });
        } else {
          actions.push({
            type: 'modify',
            path: '../routes/formRouter.ts',
            pattern: routerInsertPoint,
            templateFile: '../generators/templates/router-fixed.hbs',
          });
        }
      }
      return actions;
    }
  })
}

