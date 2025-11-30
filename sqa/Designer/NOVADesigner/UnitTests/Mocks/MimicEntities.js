/* eslint no-var: "off" */
/* eslint-disable */

/*
Representations ("mimics") of the true entities in NOVA to allow unit tests to use source files
that refer to those entities. These can still be instantiated, but will lack most of the features 
in the source entities, unless you add those features.

The reason this exists is that NOVA's entities are often loaded with functionality that demands
bringing in other script files. When your code doesn't need all of that, use the mimic 
instead of adding a list of script files to your runner file.

This file is NOT TypeScript to ensure the TypeScript compiler ignores it
because it contains names that already exist in NOVA.
*/
// Mimics the ModuleComponents namespace.
var ModuleComponents = (function()	// eslint no-var: "off"
{
	
	return {
		Note: function()
		{
			return {
				$type: '',
				ID: '',
				Locked: false,
				NoteString:	'',
				InternalNote: false,
				ToDo: false
			}
		}
	};
})();
