/* eslint no-var:0 */
/* --eslint no-undef:0 */
/* eslint eqeqeq:0 */
/**
 * Eliza Condition Plugin for CKEditor
 *   A CKEditor widget that hosts a NOVA Condition (either ConditionExpression or ConditionGroup),
 *   and has an associated editable area that supports all ckeditor commands supported elsewhere.
 *   The HTML of the widget is:
 *     <div class="elizacondition" error="true|false" logicgroup="name">
			<div class="elizacondition-json">{ "$type": "ConditionExpression", "ConditionVariable": "User Age", "ConditionOperator": "GREATERTHANOREQUALTO", "ConditionValues": [ "60" ] }
			</div>
			<div class="elizacondition-header" contenteditable="false">
				IF User Age EQUAL TO OR GREATER THAN 60
			</div>
			<div class="elizacondition-content">
				<p>You’re over 60 years old
				</p>
			</div>
		</div>

 *   A CKEditor dialog is used to configure the condition, using Nova's condition jquery-ui widget, to interact with the user.
 *   The initial value can be be started through a button on the toolbar.
 *   The value can be changed by double-clicking or selecting Edit in the context menu to open that CKEditor dialog.
 * 
 *   Editor object must have these properties:
 *     Definitions - Application.Definitions (the complete list of definitions on the app)
 *     PageState - The Application specific PageState.

 *   Requires these files already loaded:
 *     lodash
 *     jquery
 *     HTMLEditor for ConditionWidgetHtmlBuilder
 */


CKEDITOR.plugins.add('elizacondition', {

    requires: ['widget'],

    icons: 'elizacondition,elizaif', 

    init: function (editor) {

        CKEDITOR.dialog.add('elizacondition', this.path + 'dialogs/elizacondition.js');

        var pluginDirectory = this.path;
        editor.addContentsCss(pluginDirectory + 'styles/elizaconditionstyle.css');

        if ( editor.contextMenu ) {
            editor.addMenuGroup( 'ConditionGroup' );
            editor.addMenuItem( 'editConditionGroupItem', {
                label: 'Edit...',
                icon: this.path + 'icons/edit.png',
                command: 'elizacondition',
                group: 'ConditionGroup'
            });

            editor.contextMenu.addListener( function( element ) {
				let f = element.getFirst();
                if ( f && (f instanceof CKEDITOR.dom.element) && f.hasClass('elizacondition') ) {
                    return { editConditionGroupItem: CKEDITOR.TRISTATE_OFF };
                }
	            return false;
            });
        }

        // Need this to be able to define the group (eliza) in which the button for the widget shows up 
        editor.ui.addButton('ElizaCondition', {
            label: 'CASE',
            command: 'elizacondition',
            toolbar: 'eliza'
        });
	    // Need this to be able to define the group (eliza) in which the button for the widget shows up 
	    editor.ui.addButton('ElizaIF', {
		    label: 'IF',
		    command: 'elizaif',
		    toolbar: 'eliza'
	    });

		function getWidgetObject(name, title)
		{
			var supportsLogicGroup = name === 'CASE';
			return {

				button: title,

				template: HTMLEditor.ConditionWidgetHtmlBuilder.getTemplate(supportsLogicGroup, true),


				editables: { 
					content: {
						selector: HTMLEditor.ConditionWidgetHtmlBuilder.getEditablesSelector(),
					}			
			
				},

				requiredContent: HTMLEditor.ConditionWidgetHtmlBuilder.getRequiredContent(),

				upcast: function (element) {
					return element.name === 'div' && element.hasClass('elizacondition');
				},

				dialog: 'elizacondition',

				init: function () {
					let cwhb = new HTMLEditor.ConditionWidgetHtmlBuilder(editor.pageState().application, this.element.getOuterHtml(), null, supportsLogicGroup);
					this.setData('json', cwhb.getJSON());

					this.setData('logicGroup', cwhb.getLogicGroup());
					if (this.element.getAttribute('new') === 'true')
						this.setData('new', true);

					function setReadWrite()
					{
						return {
							exec: function (myeditor, isEditable) {
								$(myeditor.document.$).find('.elizacondition-content').attr('contenteditable', isEditable);
							},
							readOnly: true,
							async: false,
							canUndo: false,
							contextSensitive: false,
							editorFocus: false,
							modes: { wysiwyg:1 },
							startDisabled: false
						}
					}
					var cmd = editor.addCommand('setReadWrite', setReadWrite());
					cmd.setState(CKEDITOR.TRISTATE_ON);

				},

				data: function () {
					let cwhb = new HTMLEditor.ConditionWidgetHtmlBuilder(editor.pageState().application, this.element.getOuterHtml());
					cwhb.setCondition(HTMLEditor.ConditionWidgetHtmlBuilder.JSONToCondition(this.data.json));
					cwhb.setLogicGroup(this.data.logicGroup);
					// replace individual parts of this.element because there are other attributes attached to it that are not in cwhb
					this.element.setAttribute('logicgroup', cwhb.getLogicGroup());
					if (!this.data.new)
						this.element.removeAttribute('new');
					this.element.setAttribute('error', cwhb.hasError());
					this.element.findOne('.elizacondition-json').setText(cwhb.getJSON());
					this.element.findOne('.elizacondition-header').setHtml(cwhb.getHeader());
					// do not update elizacondition-content. That is fully managed by the widget editor
				},

				dialogCompleted: function(widget)	//eslint-disable-line no-unused-vars
				{
			
				},


			}
		}

        editor.widgets.add('elizacondition', getWidgetObject('CASE', 'Insert a CASE'));
	    editor.widgets.add('elizaif', getWidgetObject('IF', 'Insert an IF'));


    }
});