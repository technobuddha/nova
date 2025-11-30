/* eslint no-var:0 */
/* eslint no-undef:0 */
/* eslint eqeqeq:0 */
/**
 * Eliza Error Finder Plugin for CKEditor
 *   Two CKEditor commands to find the first or next element with the attribute error=true.
 *   Each offers a button in the toolbar.
 *   It does not have any UI, other than to show a selection.
 *   It requires the HTMLEditor.selectableElementOfPlugin function to apply the selection.
 */

CKEDITOR.plugins.add('elizaerrorfinder', {

//    requires: ['dialog'],

    icons: 'findfirsterror,findnexterror',

    init: function (editor) {

        var pluginDirectory = this.path;
        editor.addContentsCss(pluginDirectory + 'styles/elizaerrorfinderstyle.css');

		let walker = null;
		let contentProcessor = null;	// set in walkerEvaluate

		function walkerEvaluator(node)
		{
			contentProcessor = null;
			if (node instanceof CKEDITOR.dom.element)
				if (node.getAttribute('error') === 'true')
					contentProcessor = HTMLEditor.getProcessorByNode(node);
			return !!contentProcessor;
		}

		function walkForError(fromStart)
		{
			if (fromStart || !walker)
			{
				let range = editor.createRange();
				range.selectNodeContents(editor.document.getBody());
				walker = new CKEDITOR.dom.walker(range);
			}
			walker.evaluator = walkerEvaluator;
			let node = null;
			if (node = walker.next())	//eslint-disable-line no-cond-assign   
			{// side effect: sets contentProcessor 
				let selectableNode = contentProcessor.selectableElementOfPlugin(node);
				var newRange = editor.createRange();
				newRange.setStartBefore(selectableNode);
				newRange.setEndAfter(selectableNode);
				newRange.select();
				newRange.scrollIntoView();
				let cmd = contentProcessor.openEditorCmd();
				if (cmd)
					editor.execCommand(cmd);
				return true;
			}
			else
				walker = null;	//!!PENDING: Use new Notification plugin to do this: editor.showNotification( 'Finished search', 'Done' );
		}

		let findFirstCmd = editor.addCommand('findFirstError', //eslint-disable-line no-unused-vars
		{
			exec: function(myeditor)	//eslint-disable-line no-unused-vars
			{
				walkForError(true);
			},
			refresh: function(myeditor, path)	//eslint-disable-line no-unused-vars
			{
				this.setState( myeditor._errorCount ? CKEDITOR.TRISTATE_OFF : CKEDITOR.TRISTATE_DISABLED );
			},
			canUndo: false,
			readOnly: false,
			editorFocus: false,
		});
		let findNextCmd = editor.addCommand('findNextError', //eslint-disable-line no-unused-vars
		{
			exec: function(myeditor)	//eslint-disable-line no-unused-vars
			{
				walkForError(false);
			},
			refresh: function(myeditor, path)	//eslint-disable-line no-unused-vars
			{
				this.setState( myeditor._errorCount ? CKEDITOR.TRISTATE_OFF : CKEDITOR.TRISTATE_DISABLED );
			},
			canUndo: false,
			readOnly: false,
			editorFocus: false,
		});

        // Need this to be able to define the group (eliza) in which the button for the widget shows up 
        editor.ui.addButton('findFirstError', {
            label: 'Find first error',
            command: 'findFirstError',
            toolbar: 'elizaerrors'
        })
        editor.ui.addButton('findNextError', {
            label: 'Find next error',
            command: 'findNextError',
            toolbar: 'elizaerrors'
        })

		editor.on			//change event in wysiwyg mode
		(	'change',
			function()
			{
		//		walker = null;
			}
		);


    }
});