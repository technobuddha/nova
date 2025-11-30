/* eslint no-var:0 */
/* eslint no-undef:0 */
/*--------------------------------------------------------------------------
Purpose:
Extension to StdPrompts object to support SpokenAs=Custom.

Function StdPrompts.SpeakCustomPrompt takes these parameters:
* name (string) - Value comes from the Dynamic Variable (user or internal source)
* path (string) - Value comes from Parameter.SpokenAsCustomPath, which can be null or empty string.
  If it is supplied, it is used verbatim, except to insert a trailing \ to
  delimit it from the name.
It returns a javascript compatible string that is one of these:
* Just the name, verbatim, when there us no path.
* Path + '\' + name, where there is a path without a trailing \.
* Path + name, where there is a path with a trailing \.

Prerequisites:
- Declare _ENTER(msg) and _EXIT(msg) as global functions
---------------------------------------------------------------------------*/
/*=============================================
IMPORTANT
THIS CODE IS A CLONE OF A FUNCTION DEFINED IN APPFRAMEWORK.
THE TWO MUST BE IDENTICAL.
THIS VERSION IS EXPOSED FOR UNIT TESTING.
ANY BUG FIXES OR DESIGN CHANGED HERE MUST BE MIGRATED TO APPFRAMEWORK.
============================================*/
StdPrompts.CustomPrompt = function CustomPrompt(name, path) {

    _ENTER('StdPrompts.SpeakCustomPrompt');
    try
    {
		var result = "{" + name + "}";
		if (path)
		{
		    // expects \ separators. Users often use /. Fix that.
		    var re = new RegExp('/', 'g');
		    path = path.replace(re, '\\');
		    if (path.charAt(path.length - 1) !== '\\')
		        path = path + '\\';
		    result = "{" + path + name + "}";
		}
		return result;
    }
    finally {
        _EXIT('StdPrompts.SpeakCustomPrompt');
    }
};