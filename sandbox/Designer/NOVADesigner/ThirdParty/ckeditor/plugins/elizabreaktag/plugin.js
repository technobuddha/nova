/* eslint no-var:0 */
/* eslint no-unused-expressions:0 */

/**
 * Eliza Break tag Plugin for CKEditor. It provides a button to invoke the existing command 'shiftEnter'.
 * 'shiftEnter' knows how to insert a <br> tag correctly. 
 * It also provides a style sheet file to make br tags more visible.
 * Background: While it seems easy enough to insert a <br> tag, ckeditor treats that tag in a special way,
 * inserting and deleting it in undesirable ways unless you let it configure the <br> tag + some additional
 * hidden unicode characters (7 of x8203), which it knows is a special marker for the br you enter.
 */

( function() {

	var pluginName = 'elizabreaktag';

	// Register a plugin named "elizabreaktag".
	CKEDITOR.plugins.add( pluginName, {
		icons: pluginName,
		init: function( editor ) {
			if ( editor.blockless )
				return;
			var pluginDirectory = this.path;
			editor.addContentsCss(pluginDirectory + 'styles/elizabreaktagstyle.css');

			editor.ui.addButton && editor.ui.addButton( pluginName, {
				label: 'break tag',
				command: 'shiftEnter',
				toolbar: 'otherinserts,40'
			} );
		}
	} );
} )();
