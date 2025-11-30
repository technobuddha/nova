/* eslint no-var:0 */
/* eslint no-undef:0 */
/* eslint eqeqeq:0 */
/* eslint space-before-function-paren:0 */
/* eslint no-trailing-spaces:0 */
/* eslint no-unused-vars:0 */
/* eslint padded-blocks:0 */

/*------------------------------------------------
Eliza Condition Plugin's dialog.
Edits a Condition object subclass using our jquery-ui condition widget.
It supports both CASE and IF with changes made to the UI for each. 
Effective IF is scaled down CASE, with no visible LogicGroup
and a logicGroup always assigned to 'none'.

Passes data through the widget.data property in these fields:
json- string with the json representing the condition or empty string.
logicGroup- string for the grouping. If 'none', this becomes an IF editor.
new - boolean. Determines if creating a new item.
------------------------------------------------*/

var elizaConditionNextDlgId = 0;
CKEDITOR.dialog.add('elizacondition', function (editor) {

    let contentId = 'elizaconditionDlg' + editor.pageState().applicationId + '_' + elizaConditionNextDlgId++;
	let radioGroup = `Radio_${contentId}`;
	let dialogObj = null;	// gets assigned to the dialog object which has addFocusable in onLoad. Available for use in setup of uielements.

	// This HTML is shared by both CASE and IF formats. The attribute scope="CASE|IF" will hide that item if the format doesn't support it.
	let content =	`<div id="${contentId}" class="elizaConditionDlg ">`
					+	'<fieldset class="conditionContainer"><legend class="title">When to use this content</legend>'
					+		`<input type="radio" name="${radioGroup}" id="When_${contentId}" value="when" tabindex="0"  scope="CASE" />`
					+		'<div class="componentAssembly">'
					+			`<div id="Condition_${contentId}" ></div>`	// the conditions widget is assigned to this.
					+		'</div><br />' 
					+		`<input type="radio" name="${radioGroup}" id="Otherwise_${contentId}" value="otherwise" tabindex="0"  scope="CASE" />`
					+		`<label for="Otherwise_${contentId}" scope="CASE" ><span class="action">OTHERWISE</span><span class="elseinfo">when no WHEN condition in this group applies</span></label>`
					+	'</fieldset>' 
					+	`<div id="Error_${contentId}" class="errorMessage" ></div>`
					+	'<fieldset class="logicGroupContainer" scope="CASE" ><legend class="title">CASE grouping</legend>'
					+		'<div class="elizaConditionDlgColors" >'
					+			`<span>CASE group color:</span> <div name="logicGroup" id="LogicGroup_${contentId}" tabindex="0" ></div>`
					+		'</div><br />'
					+		'<div class="memberstitle">Members</div>'
					+			`<div name="allInGroup" id="AllInGroup_${contentId}" ></div>`
					+	'</fieldset>'
					+ '</div>';

	function updateAllInGroup()
	{
		let logicGroup = $(`#LogicGroup_${contentId}`).cssPicker('getValue');
		let allInGroup = $(`#AllInGroup_${contentId}`).empty();
		let email = editor.getData();
		let groupElements = $('<div>').html(email).find(`.elizacondition[logicgroup=${logicGroup}]`);
		if (groupElements.length)
		{
			let ul = $('<ul>');
			allInGroup.append(ul);
			groupElements.each(function (index, el)
			{
				let element = $(el);
				let li = $('<li>');
				ul.append(li);
				let json = element.children('.elizacondition-json').text();
				if (json)
					li.append($('<span>').html(element.find('.conditionDescription').html()));
				else
					li.append($('<span>').text('ELSE'));
			});
		}
	}
	function assignFocusElements()
	{
		HTMLEditor.fixFocusElements(dialogObj, $('#' + contentId), true);
	}

    return {
        title: 'Set up a condition',
        minWidth: 600,
        minHeight: 80,
		resizable: CKEDITOR.DIALOG_RESIZE_NONE,
        contents: [
            {
                id: 'info',
                elements: [
                    {
                        id: 'selectCondition',
						type: 'html',
						html: content,
                        label: 'Set up a condition',
                        items: [],
                        setup: function (widget) {	//eslint-disable-line no-unused-vars
							let newItem = !!widget.data.new;

							let host = $('#Condition_'+contentId);


						// The enclosing frame of cke dialog includes this class.
						// Due to having 'cke_reset_all *' defined, every child element gets
						// all attributes overridden. That's very bad because it clobbers most 
						// of our style sheets!
							host.closest('.cke_reset_all').removeClass('cke_reset_all').addClass('elizaDialogContent_outerframe'); 

							let exists = host.standaloneCondition('instance');
							if (exists)
							{
								host.standaloneCondition('option', 'definitions', editor.Definitions);
							}
							else
							{
								host.standaloneCondition(
									{
										pageState: editor.pageState,
										definitions: editor.Definitions,
									})
									.on('errorChange', function()
									{
										let container = $('#Error_'+contentId).empty();
										if ($(`[name=${radioGroup}]:checked`).val() === 'when')
										{
											let messages = host.parent().find('[errorMessage]');
											if (messages.length)
											{
												container.append( $('<img>').attr('src', '../../../../../Images/Errors/error.png') );
												let ul = $('<ul>');
												container.append(ul);
												messages.each(function (index, el)
												{
													let msgEl = $(el);
													let li = $('<li>').text(msgEl.attr('errorMessage'));
													ul.append(li);
												});
											}
										}
									})
									.on('transformed', function()
									{
										assignFocusElements();
										host.trigger('errorChange');
									});
							}

							let json = widget.data.json;
							if (json)
							{
								let condition = Conditions.deserialize(JSON.parse(json));
								host.standaloneCondition('setValue', condition);
							}
							else
								host.standaloneCondition('setValue', new Conditions.ConditionExpression());
		                    $(`[name=${radioGroup}][value=${json || newItem ? 'when' : 'otherwise'}`)
			                    .prop('checked', true);

	                        let supportsLogicGroup = widget.data.logicGroup !== 'none';

	                        if (supportsLogicGroup)
	                        {
		                        $(`#${contentId} [scope=CASE]`).show();
		                        $(`#${contentId} [scope=IF]`).hide();
		                        $(`#${contentId}.elizaConditionDlg`).attr('type', 'case');
		                        let choices = [];
		                        for (let i = 1; i <= 12; i++)
			                        choices.push(`group${i}`);

		                        let groupHost = $(`#LogicGroup_${contentId}`).cssPicker(
			                        {
				                        choices: choices,
				                        pickMenuClass: 'pickMenu cssPickerMenu elizaConditionDlgColors',
			                        }).on('update', updateAllInGroup);
		                        if (newItem && editor._lastLogicGroup) // new items adapt the previously selected color group
			                        widget.data.logicGroup = editor._lastLogicGroup;
		                        groupHost.cssPicker('setValue', widget.data.logicGroup);
		                        updateAllInGroup();

		                        $(`[name=${radioGroup}]`).on('click',
			                        function()
			                        {
				                        host.trigger('errorChange');
			                        });
	                        }
	                        else
	                        {
		                        // no logic group. hide stuff
		                        $(`#${contentId} [scope=IF]`).show();
		                        $(`#${contentId} [scope=CASE]`).hide();
		                        $(`#${contentId}.elizaConditionDlg`).attr('type', 'if');
	                        }

	                        $('#Error_'+contentId).empty();
							host.standaloneCondition('validate');
							host.trigger('errorChange');

							assignFocusElements();

                        },
                        commit: function (widget) {
							if ($(`[name=${radioGroup}]:checked`).val() === 'when')
							{
								let condition =  $('#Condition_'+contentId).standaloneCondition('getValue');
								let json = condition ? JSON.stringify(condition.serialize()) : '';
								widget.setData('json', json);
							}
							else
								widget.setData('json', '');
	                        if (widget.data.logicGroup !== 'none')
	                        {
		                        editor._lastLogicGroup =
			                        _.defaultTo($(`#LogicGroup_${contentId}`).cssPicker('getValue'), 'none');

		                        widget.setData('logicGroup', editor._lastLogicGroup);
	                        }
							else
		                        widget.setData('logicGroup', 'none');

	                        widget.setData('new', false);
							widget.dialogCompleted(widget);
                        },
                    },
                ]
            }
        ],

		onOk: function(evt)
		{
			// validate condition exists
			if ($(`[name=${radioGroup}]:checked`).val() === 'when')
			{
				let condElement = $('#Condition_'+contentId);
				if (condElement.attr('errorID') || condElement.find('[errorID]').length)
				{
					evt.stop();
					evt.data.hide = false;
				}
			}
		},

		onLoad: function(evt)
		{
			dialogObj = this;
		},

    };
});