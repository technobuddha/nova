interface Error
{
	stack:	string;
}

interface StringDictionary<T>
{
	[index: string]: T;
}

interface NumberDictionary<T> extends StringDictionary<T>
{
	[index: number]: T;
}

interface HTMLInputElement
{
	selectionDirection: string;

	/**
	  * Sets the start and end positions of a selection in a text field.
	  * @param start The offset into the text field for the start of the selection.
	  * @param end The offset into the text field for the end of the selection.
	  */
	setSelectionRange(start: number, end: number, direction?: string): void;
}