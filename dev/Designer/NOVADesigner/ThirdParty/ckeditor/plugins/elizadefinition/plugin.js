/* eslint no-var:0 */
/* eslint no-undef:0 */
/* eslint eqeqeq:0 */
/**
 * Eliza Definition Plugin for CKEditor
 *   A CKEditor widget that hosts a NOVA Definition,
 *   tagged with its definition type.
 *   The HTML of the widget is:
 *      <span class="elizadefinition" datatype="alternation|variable|parameter" data-retrievefrom="none|user|internal|system" error="true|false" >Definition name case insensitive</span>
 *   If functions were applied, there is an additional attribute 'functions' that contains HTMLEncoded JSON representing the
 *   objects from the functions defined.
 *   There are no areas within this tag that CKEditor can edit itself. (Widget definition's editables property is empty.)

 *   A CKEditor dialog is used to select the definition, using Nova's definition jquery-ui widget, to interact with the user.
 *   The initial value can be be started either through a button on the toolbar or a keystroke.
 *   The value can be changed by double-clicking or selecting Edit in the context menu to open that CKEditor dialog.
 * 
 *   Editor object must have these properties:
 *     Definitions - Application.Definitions (the complete list of definitions on the app)
 *     PageState - The Application specific PageState.
 */

CKEDITOR.plugins.add('elizadefinition', {

    requires: ['widget'],

    icons: 'elizadefinition',

    init: function (editor) {
		/**
		Creates the inner HTML of the Template:
		<span class="elizadefinition" datatype="alternation|variable|parameter" data-retrievefrom="none|user|internal|system" data-cke-survive=1>Definition name case insensitive</span>
		*/


        CKEDITOR.dialog.add('elizadefinition', this.path + 'dialogs/elizadefinition.js');

        var pluginDirectory = this.path;
        editor.addContentsCss(pluginDirectory + 'styles/elizadefinitionstyle.css');

        if ( editor.contextMenu ) {
            editor.addMenuGroup( 'DefinitionGroup' );
            editor.addMenuItem( 'editDefinitionGroupItem', {
                label: 'Edit...',
                icon: this.path + 'icons/edit.png',
                command: 'elizadefinition',
                group: 'DefinitionGroup'
            });

            editor.contextMenu.addListener( function( element ) {
				let f = element.getFirst();
                if ( f && (f instanceof CKEDITOR.dom.element) && f.hasClass('elizadefinition') ) {
                    return { editDefinitionGroupItem: CKEDITOR.TRISTATE_OFF };
                }
				return null;
            });
        }

        // Need this to be able to define the group (eliza) in which the button for the widget shows up 
	    editor.ui.addButton('ElizaDefinition',
	    {
		    label: 'Definition',
		    command: 'insertDefinition',
		    toolbar: 'definition'
	    });



		editor.addCommand('insertDefinition', { 
			exec: function(myeditor)	//eslint-disable-line no-unused-vars
			{
				editor.execCommand('elizadefinition');
			}
		});

		editor.setKeystroke( CKEDITOR.CTRL + 219, 'insertDefinition');	// 91 = [
//editor.on( 'key', function( evt ) {
//    if ( evt.data.keyCode == CKEDITOR.CTRL + 219 ) {
//        // Do something...

//        // Cancel the event, so other listeners will not be executed and
//        // the keydown's default behavior will be prevented.
//        evt.cancel();
//    }
//} );

		var nested = false;
        editor.widgets.add('elizadefinition', {

            button: 'Insert a Definition',

            template:
                    '<span data-type="text-interaction" class="elizadefinition" data-cke-survive="true" error="false">' +
                        '<span class="textid" data-type="variable" data-retrievefrom="none" data-cke-survive="true">Unassigned</span>' +
                    '</span>',

            editables: {  },

            allowedContent: 'span(!elizadefinition); span(!textid); {datatype};',
            requiredContent: 'span(elizadefinition);',

            upcast: function (element) {
                return element.name === 'span' && element.hasClass('elizadefinition');
            },

            dialog: 'elizadefinition',

            init: function () {
                var elemText = this.element.getText();
                var dataType = this.element.$.getAttribute('datatype');
				var from = this.element.$.getAttribute('retrievefrom');
 				var error = this.element.$.getAttribute('error');
	            var fnc = this.element.$.getAttribute('functions');
                if (dataType) 
					this.setData('datatype', dataType);
                if (elemText) 
					this.setData('definitionname', elemText);
				if (from)
					this.setData('retrievefrom', from);
	            if (fnc)
	            {
		            let fx = Functions.arrayToFunctions(JSON.parse(fnc));
		            this.setData('functions', fx);
	            }
	            if (!error)
					error = 'false';
				this.setData('error', error);
            },

            data: function () {
				if (nested)
					return true;
				nested = true;
                var defName = this.data.definitionname;
                if(defName)
				{
                    this.element.setText(defName);
					var def = editor.Definitions[defName.toLowerCase()];
					if (def !== undefined)
					{
						var defType = def.$type.toLowerCase();
						this.element.setAttribute('datatype', defType);
						this.setData('datatype', defType);
						var retrieveFrom = def.RetrieveFrom || 'none';
						this.element.setAttribute('retrievefrom', retrieveFrom.toLowerCase());
						this.setData('retrievefrom', retrieveFrom.toLowerCase());

						if (this.data.functions && this.data.functions.length)
						{
							this.data.functions = Functions.arrayToFunctions(this.data.functions);	// functions may be an array of objects after a copy and paste of a definition widget. This is where it is fixed.
							this.element.setAttribute('functions', JSON.stringify(this.data.functions));
						}
						else
							this.element.removeAttribute('functions');

						let valid = !_.isNil(def.validate(editor.pageState().application));
						this.element.setAttribute('error', valid.toString());
						this.setData('error', valid.toString());
					}
				}
				nested = false;
				return true;
            },

			dialogCompleted: function(widget)
			{
			// advance the cursor after OK on a new element
				if (_.isNil(widget.data.datatype))
				{
					// Must wait until the dialog is gone...
					Delay(function()
					{
						var pCon = widget.element.getParent(); // the element is a <span> tag inside the one we want to select.
						var newRange = new CKEDITOR.dom.range(editor.document);
						newRange.moveToPosition(pCon, CKEDITOR.POSITION_AFTER_END);
						newRange.select();
					},100);
				}

			},

        });


    }
});