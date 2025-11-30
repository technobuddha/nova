/* eslint no-var:0 */
/* eslint no-undef:0 */
/* eslint eqeqeq:0 */
/* eslint no-use-before-define:0 */
/* eslint no-unused-expressions:0 */
/* eslint guard-for-in:0 */
/* eslint no-script-url:0 */
/* eslint no-unused-vars:0 */
/* eslint one-var-declaration-per-line:0 */
/* eslint one-var:0 */
/* eslint computed-property-spacing:0 */
/* eslint no-negated-condition:0 */
/* eslint no-trailing-spaces:0 */

/**
 * Eliza Tag Editor
 *   Operates on the block immediately associated with the insertion point or start of selection.
 *   Provides the Eliza TagEditor UI to edit the tagname, attributes and styles of that block element.
 *   Its UI does not use the CKEditor dialogs. Instead, it uses Nova's Dialog class together with
 *   tagEditorPane for the UI.
 *   Actual work is handled by CKEditorUtilities.ICKEditorTag implementations.
 */

CKEDITOR.plugins.add('elizatageditor', {
	lang: 'en',
	hidpi: true, 

    icons: 'elizatageditor',

    init: function (editor) {

        var pluginDirectory = this.path;

		editor.addCommand('elizatageditor', //eslint-disable-line no-unused-vars
		{
			exec: function(myeditor)	//eslint-disable-line no-unused-vars
			{
				myeditor.execCommand('enableelizashowblocks');
				var elementToEdit = CKEditorUtilities.ResolveSelection(myeditor);
				if (elementToEdit && !elementToEdit.isReadOnly())
				{
					var cket = CKEditorUtilities.GetCKEditorTag(elementToEdit.getName());
					//var styleTagContents = CKEditorUtilities.ExtractFromStyleTags(myeditor);
					//cket.DisplayEditor(elementToEdit, myeditor, styleTagContents, myeditor.pageState());
					cket.DisplayEditor(new CKEditorUtilities.CKEditorElementContext(elementToEdit, myeditor));
				}
			},
			refresh: function(myeditor, path)	//eslint-disable-line no-unused-vars
			{
				var elementToEdit = CKEditorUtilities.ResolveSelection(myeditor);
				this.setState( elementToEdit ? CKEDITOR.TRISTATE_OFF : CKEDITOR.TRISTATE_DISABLED );
				$('#' + myeditor.ui.instances.elizatageditor._.id + '>.cke_button_label').html(elementToEdit ? elementToEdit.getName() : '<i>none</i>');
			},
			canUndo: false,	// handled by ICKEditorTags.FinishEditor.
			readOnly: false,
			editorFocus: true,
			contextSensitive: true,
			startDisabled: true,
		});

        editor.ui.addButton('elizatageditor', {
            label: 'Tag Editor',
            command: 'elizatageditor',
            toolbar: 'presentation'
        });

		editor.setKeystroke( CKEDITOR.CTRL + 32 /*L space*/, 'elizatageditor' );
		if ( editor.contextMenu ) {
            editor.addMenuGroup( 'tag' );
			editor.addMenuItems( {
				elizatageditor: {
					label: editor.lang.elizatageditor.menu,
					command: 'elizatageditor',
					group: 'tag',
					order: 1
				},

			} );

		// If the "contextmenu" plugin is loaded, register the listeners.
			editor.contextMenu.addListener( function( element ) {
				if ( CKEditorUtilities.ResolveSelection(editor) )
					return { elizatageditor: CKEDITOR.TRISTATE_OFF };
			} );
		}

    }
});