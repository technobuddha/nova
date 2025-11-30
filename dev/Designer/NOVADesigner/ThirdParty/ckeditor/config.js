/**
 * @license Copyright (c) 2003-2015, CKSource - Frederico Knabben. All rights reserved.
 * For licensing, see LICENSE.md or http://ckeditor.com/license
 */
CKEDITOR.editorConfig = function( config )
{
	config.skin = 'nova';
	config.language = 'en';
//    config.extraPlugins = 'elizacondition,elizadefinition,elizaimagelibrary,elizaerrorfinder,elizabreaktag,elizatextdestination,elizachangetag,elizainserttag,elizashowblocks,elizatageditor,elizaelementspath,doksoft_button,doksoft_table_new,liststyle,selectall';
    config.extraPlugins = 'elizacondition,elizadefinition,elizaimagelibrary,elizaerrorfinder,elizalink,elizabreaktag,elizatextdestination,elizachangetag,elizainserttag,elizashowblocks,elizatageditor,elizaelementspath,doksoft_button,doksoft_table_new,liststyle,selectall';
    config.removePlugins = 'floating-tools,resize,image,image2,textselection,elementspath,link';

    config.height = 500;	// auto sizing code overrides this in emailAssembly.ts
    config.width = '100%';
    config.entities = false;
//    config.entities_latin = false;
//    config.entities_greek = false;
    config.allowedContent = true;           //disable advanced content filtering
	config.fullPage = true;		// only way to preserve DOCTYPE, HTML, and HEAD tags.

	// NOTE: Any button that should show its label must have a style sheet class
	// defined in the emailAssembly.ts file, using the type of button plus its name.

config.toolbar = [
    { name: 'elizaerrors', items: ['findFirstError', 'findNextError'] },
	// insertion items and actions done early
    { name: 'eliza', items: ['ElizaDefinition', '-', 'ElizaCondition', 'ElizaIF', '-', 'ElizaTextDestination'] },

    { name: 'utilities', 
		groups: [ 'find', 'selection', 'spellchecker' ], 
		items: [ 'Find', 'Replace', '-', 'Scayt' ] },

	// actions more about editing
    { name: 'clipboard', 
		groups: [ 'clipboard', 'undo' ], 
		items: [ 'Undo', 'Redo', '-', 'Cut', 'Copy', 'Paste', 'PasteText', 'PasteFromWord', '-', 'SelectAll' ] },	//NOTE: SelectAll isn't appearing
    { name: 'document',  groups: [ 'mode' ],  items: [ 'Source', '-', 'ElizaShowBlocks' ] },
    '/',
	// row involves inserts and styling
	{ name: 'presentation', items: ['elizatageditor', 'ElizaInsertTag' ] },
	{ name: 'inserts', items: [ 'doksoft_table_new', 'BulletedList', 'NumberedList', 'elizaimagelibrary' ] },
    { name: 'links', items: [ 'elizalink', 'Unlink' ] },
	{ name: 'otherinserts', items: [ 'doksoft_button', 'SpecialChar', 'elizabreaktag' ] },
	{ name: 'inline', items: ['Bold', 'Italic', 'Underline'] },
	{ name: 'otherstyling', items: ['ListStyle'] },
	{ name: 'deprecating', items: ['ElizaChangeTag'] },
];


/* Toolbar before scaledown on Sprint 33 
config.toolbar = [
    { name: 'document', groups: [ 'mode', 'document', 'doctools' ], items: [ 'Source', '-', 'Save', 'NewPage', 'Print', '-', 'Templates' ] },
    { name: 'clipboard', groups: [ 'clipboard', 'undo' ], items: [ 'Cut', 'Copy', 'Paste', 'PasteText', 'PasteFromWord', '-', 'Undo', 'Redo' ] },
    { name: 'editing', groups: [ 'find', 'selection', 'spellchecker' ], items: [ 'Find', 'Replace', '-', 'SelectAll', '-', 'Scayt' ] },
    { name: 'forms', items: [ 'Form', 'Checkbox', 'Radio', 'TextField', 'Textarea', 'Select', 'Button', 'ImageButton', 'HiddenField' ] },
    '/',
    { name: 'basicstyles', groups: [ 'basicstyles', 'cleanup' ], items: [ 'Bold', 'Italic', 'Underline', 'Strike', 'Subscript', 'Superscript', '-', 'RemoveFormat' ] },
    { name: 'paragraph', groups: [ 'list', 'indent', 'blocks', 'align', 'bidi' ], items: [ 'NumberedList', 'BulletedList', '-', 'Outdent', 'Indent', '-', 'Blockquote', 'CreateDiv', '-', 'JustifyLeft', 'JustifyCenter', 'JustifyRight', 'JustifyBlock', '-', 'BidiLtr', 'BidiRtl', 'Language' ] },
    { name: 'links', items: [ 'elizalink', 'Unlink' ] },
    { name: 'insert', items: [ 'elizaimagelibrary', 'Flash', 'Table', 'HorizontalRule', 'Smiley', 'SpecialChar', 'PageBreak', 'Iframe' ] },
    '/',
    { name: 'styles', items: [ 'Styles', 'Format', 'Font', 'FontSize' ] },
    { name: 'colors', items: [ 'TextColor', 'BGColor' ] },
    { name: 'others', items: ['-'] },
    { name: 'about', items: [ 'About' ] },
	'/',
    { name: 'eliza', groups: ['definition', 'case'], items: ['ElizaDefinition', '-', 'ElizaCondition'] },
    { name: 'elizaerrors', items: ['findFirstError', 'findNextError'] },
    { name: 'doksoft', items: ['doksoft_button', 'doksoft_table_new'] }
];
*/

//    config.removeButtons = 'prevContent', 'nextContent', 'buttonConfig';
    config.baseFloatZIndex = 91;	// above slider bars (set to 90) but below popup menus (set to 102)
    // Remove some buttons provided by the standard plugins, which are
    // not needed in the Standard(s) toolbar.
    config.removeButtons = 'Underline,Subscript,Superscript';

    // For the Format dropdown, common block elements. See: http://docs.ckeditor.com/#!/guide/dev_format
    config.format_tags = 'p;div;center;h1;h2;h3';
	config.format_center = { name: 'Center', element: 'center', type: CKEDITOR.STYLE_BLOCK };
	// See emailAssembly.ts for overriding the Format plugin's language file.

    // Simplify the dialog windows.
    config.removeDialogTabs = 'image:advanced;link:advanced';

	// The dimming of the area surrounding a popup dialog. Made to match how we do it elsewhere
	config.dialog_backgroundCoverColor = 'rgb(170, 170, 170)';
	config.dialog_backgroundCoverOpacity = 0.3;

	config.dialog_noConfirmCancel = true;

	// Preferred for emails. However, it may not be right for web survey. This may need to be moved to configuring emailassembly.
	config.docType = '<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN" "http://www.w3.org/TR/html4/loose.dtd">';

	// Colors meant to match Text Search. Does not use the animation or opacity though.
	config.find_highlight = 
	{
		element: 'span',
		styles: { 'background-color': '#e7e', opacity: 1 }
	};

	config.fontSize_sizes = '6/6px;8/8px;9/9px;10/10px;11/11px;12/12px;14/14px;16/16px;18/18px;20/20px;24/24px;36/36px;48/48px;smaller;larger;small;x-small;large;x-large';

	// "web safe fonts" from http://www.w3schools.com/cssref/css_websafe_fonts.asp
	config.font_names = 'Arial/Arial, Helvetica, sans-serif;Arial Black/Arial Black, Gadget, sans-serif;Comic Sans MS/Comic Sans MS, cursive, sans-serif;Courier New/Courier New, Courier, monospace;Georgia, serif;Lucida/Lucida Sans Unicode, Lucida Grande, sans-serif;Lucida Console/Lucida Console, Monaco, monospace;Palatino/Palatino Linotype, Book Antiqua, Palatino, serif;Tahoma/Tahoma, Geneva, sans-serif;Times New Roman/Times New Roman, Times, serif;Trebuchet/Trebuchet MS, Helvetica, sans-serif;Verdana/Verdana, Arial, Helvetica, sans-serif;Crimson Text from Google/Crimson Text, Times New Roman, Times, serif';


	config.specialChars = [ 
		// many from official list from HED
		// diacritic characters
		'&Agrave;', '&Aacute;', '&Acirc;', '&Atilde;', '&Auml;', '&Aring;', '&AElig;', '&Ccedil;', '&Egrave;', '&Eacute;', '&Ecirc;', 
		'&Euml;', '&Igrave;', '&Iacute;', '&Icirc;', '&Iuml;', '&ETH;', '&Ntilde;', '&Ograve;', '&Oacute;', '&Ocirc;', '&Otilde;', '&Ouml;',  
		'&Oslash;', '&Ugrave;', '&Uacute;', '&Ucirc;', '&Uuml;', '&Yacute;', '&THORN;', '&szlig;', '&agrave;', '&aacute;', '&acirc;', '&atilde;', 
		'&auml;', '&aring;', '&aelig;', '&ccedil;', '&egrave;', '&eacute;', '&ecirc;', '&euml;', '&igrave;', '&iacute;', '&icirc;', '&iuml;', '&eth;', 
		'&ntilde;', '&ograve;', '&oacute;', '&ocirc;', '&otilde;', '&ouml;', '&oslash;', '&ugrave;', '&uacute;', '&ucirc;', '&uuml;', 
		'&yacute;', '&thorn;', '&yuml;', '&OElig;', '&oelig;', '&#372;', '&#374;', '&#373;', '&#375;',
		// formatting
		'&lsquo;', '&rsquo;', '&ldquo;', '&rdquo;', // single and double left and right curly quotes
		'&#33;',	// exclamation mark
		'&iquest;', // inverted question mark
		'&amp;',	// ampersand
		'&#42;',	// asterisk
		'&ndash;',	// en dash
		'&mdash;',  // em dash
		'&hellip;',	// ellipsis
		'&nbsp;', 
		//'&#2002;',	// en-space
		//'&#2003;',	// em-space
		'&#8226;',	// bullet dot
		'&bull;',	// another bullet dot
		'&#9679;',	// password dot
		//'&#2218;',	// hollow dot
		'&diams;',	// diamond
		//'&#22C4;',	// hollow diamond
		//'&#2023;',	// right pointing triangle bullet
		'&middot;',	// middle dot
		'&dagger;',	// dagger
		'&Dagger;',	// double dagger

		// math symbols
		'&times;',	// multiply
		'&divide;', // divide
		'&plusmn;', // plus or minus
		'&asymp;',	// approximate equals
		'&frac14;', '&frac12;', '&frac34;',		// fractions
		'&sup1;', '&sup2;', '&sup3;',	// superscripted 1, 2 (squared), 3 (cubed)
		// special symbols
		'&copy;',	// copyright
		'&reg;',	// registered trademark
		'&trade;',	// trademark sign
		'&deg;',	// degree sign
		'&cent;', '&euro;',	'&pound;', '&curren;', '&yen;', // monetary symbols
		'&rarr;', '&rArr;', '&hArr;'  
	];
	config.linkShowTargetTab = false;
	config.linkShowAdvancedTab = false;

	// magicline is the horizontal insertion point
	config.magicline_everywhere = true;
	config.magicline_color = '#E17009';	// same orange as in our highlighted tabs and buttons

    // codemirror plugin config
    config.codemirror = {

        // Set this to the theme you wish to use (codemirror themes)
        theme: 'default',

        // Whether or not you want to show line numbers
        lineNumbers: true,

        // Whether or not you want to use line wrapping
        lineWrapping: true,

        // Whether or not you want to highlight matching braces
        matchBrackets: true,

        // Whether or not you want tags to automatically close themselves
        autoCloseTags: true,

        // Whether or not you want Brackets to automatically close themselves
        autoCloseBrackets: true,

        // Whether or not to enable search tools, CTRL+F (Find), CTRL+SHIFT+F (Replace), CTRL+SHIFT+R (Replace All), CTRL+G (Find Next), CTRL+SHIFT+G (Find Previous)
        enableSearchTools: true,

        // Whether or not you wish to enable code folding (requires 'lineNumbers' to be set to 'true')
        enableCodeFolding: false,	// it will still appear, due to bugs in the implementation. Several patches have been applied to sources:
		// in ckeditor.js, replace 'foldGutter=!0' -> 'folderGutter=false'
		// in codemirror.min.js, create a function fixType that takes a string and returns the same string except replaces 'clear' with 'clearevent'.
		// in codemirror.min.js, call that function with type=fixType(type) in 'on', 'off', and 'getHandlers' functions.

        // Whether or not to enable code formatting
        enableCodeFormatting: true,

        // Whether or not to automatically format code should be done when the editor is loaded
        autoFormatOnStart: true,

        // Whether or not to automatically format code should be done every time the source view is opened
        autoFormatOnModeChange: true,

        // Whether or not to automatically format code which has just been uncommented
        autoFormatOnUncomment: true,

        // Define the language specific mode 'htmlmixed' for html including (css, xml, javascript), 'application/x-httpd-php' for php mode including html, or 'text/javascript' for using java script only
        mode: 'htmlmixed',

        // Whether or not to show the search Code button on the toolbar
        showSearchButton: true,

        // Whether or not to show Trailing Spaces
        showTrailingSpace: true,

        // Whether or not to highlight all matches of current word/selection
        highlightMatches: true,

        // Whether or not to show the format button on the toolbar
        showFormatButton: true,

        // Whether or not to show the comment button on the toolbar
        showCommentButton: true,

        // Whether or not to show the uncomment button on the toolbar
        showUncommentButton: true,

        // Whether or not to show the showAutoCompleteButton button on the toolbar
        showAutoCompleteButton: true,
        // Whether or not to highlight the currently active line
        styleActiveLine: true
    };


};
