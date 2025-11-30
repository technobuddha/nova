/* eslint no-var:0 */
/* eslint no-undef:0 */
/* eslint eqeqeq:0 */

/*------------------------------------------------
Eliza Definition Plugin's dialog.
Edits the current value of the plugin.

Values are Definition names, where a list of definitions
supplied by the Application is reduced to those legal here:
* Variables
* Parameters
* Alternations
* DefinitionList
------------------------------------------------*/

var elizaDefinitionNextDlgId = 0;
CKEDITOR.dialog.add('elizadefinition', function (editor) {

	var contentId = 'elizadefinitionDlg' + editor.pageState().applicationId + '_' + elizaDefinitionNextDlgId++;
	let dialogObj = null;	// gets assigned to the dialog object which has addFocusable in onLoad. Available for use in setup of uielements.

	return {
		title: 'Insert a definition',
		minWidth: 200,
		minHeight: 50,
		resizable: CKEDITOR.DIALOG_RESIZE_NONE,
		contents: [
			{
				id: 'info',
				elements: [
					{
						id: 'selectDefinition',
						type: 'html',
						html: ` <div id="${contentId}" class="elizaDefinitionDlg">`
							 +      `<div id="Definition_${contentId}" tabIndex="0" ></div>`	// the definitions widget is assigned to this.
							 +		'<div id="Info_' + contentId + '" class="functionContainerMenu" ></div>'
							 +		'<div id="Error_' + contentId + '" class="errorMessage" ></div>'
							 + '</div>',

						label: 'Select a Definition',
						items: [],
						setup: function (widget) {
							let host = $('#Definition_'+contentId);


						// The enclosing frame of cke dialog includes this class.
						// Due to having 'cke_reset_all *' defined, every child element gets
						// all attributes overridden. That's very bad because it clobbers most
						// of our style sheets!
							host.closest('.cke_reset_all').removeClass('cke_reset_all').addClass('elizaDialogContent_outerframe');


							let exists = host.functionContainer('instance');
							if (exists)
							{
//								host.functionContainer('option', 'definitions', editor.Definitions);
								host.removeClass('caret');
							}
							else
							{
								host.functionContainer
								(
									{
										pageState: editor.pageState,
// if set, DEFINITION: update events are ignored: definitions: editor.Definitions,
										limitToChoices:			false,
										alternation:			true,
										constant:				false,
										definitionList:			true,
										parameter:				true,
										schedule:				false,
										synthesized:			false,
										variable:				true,
										user:					true,
										system:					true,
										question:				false,
										internal:				true,
										allowEdit:				false,
										tabAfterClickToClose:	false,
										editFunctionsButton:	true,
										displayMenuAfterSaveEditors: false,
										allowEditDefinition:	true
									}
								)
								.on
								( 'update',
									function()
									{
										let content = host.functionContainer('getDefinitionInfo', null, false);
										if (content)
										{
											let container = $('#Info_' + contentId).empty();
											container.show();
											container.append(content);

											$('#Error_' + contentId).empty();
										}
									}
								
								)
								.on
								(	'errorChange',
									function()
									{
										let message = _.defaultTo(host.attr('errorMessage'), '');
										let container = $('#Error_'+contentId).empty();
										if (message)
										{
											container.append( $('<img>').attr('src', '../../../../../Images/Errors/error.png').attr('title', message) );
											container.append( $('<span>').text(message));

											$('#Info_' + contentId).empty().hide();
										}
									}
								);
							}
							if (widget.data.definitionname === 'Unassigned')
								widget.data.definitionname = '';
							let fc = // must be compatible with <Functions.IFunctionContainer>
							{
								Definition: widget.data.definitionname,
								Functions: widget.data.functions
							};
							host.functionContainer('setValue', fc);
							host.functionContainer('validate');
							host.trigger('update');
							HTMLEditor.fixFocusElements(dialogObj, $('#' + contentId), true);
						},
						commit: function (widget)
						{
							let host = $('#Definition_'+contentId);
							host.removeClass('caret').trigger('caretout');
							let fc = host.functionContainer('getValue');
							widget.setData('definitionname', fc ? _.defaultTo(fc.Definition, 'Unassigned') : 'Unassigned');
							widget.setData('functions', fc ? _.defaultTo(fc.Functions, null) : null);
							widget.dialogCompleted(widget);
						},
					},
				]
			}
		]
		,onLoad:function()
		{
			dialogObj = this;
		},
		onOk: function(evt)
		{
			// validate definition exists
			if ($('#Definition_'+contentId).attr('errorID'))
			{
				evt.stop();
				evt.data.hide = false;
			}
			let host = $('#Definition_'+contentId);
			host.removeClass('caret').trigger('caretout');
		},
		onCancel: function()
		{
			let host = $('#Definition_'+contentId);
			host.removeClass('caret').trigger('caretout');
			
		}

	};
});