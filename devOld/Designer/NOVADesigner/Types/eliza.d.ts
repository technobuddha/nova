interface Error
{
	stack:	string;
}

interface Console
{
	group(...object: any[]);
	groupCollapsed(...object: any[]);
}

interface JQueryElizaNamespace
{
}

interface JQueryStatic
{
	eliza:	JQueryElizaNamespace;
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


interface AudioNode
{
	disconnect(destination: AudioNode, output?: number, input?: number): void;
}

type TypedArray	=	Int8Array
				|	Uint8Array
				|	Uint8ClampedArray
				|	Int16Array
				|	Uint16Array
				|	Int32Array
				|	Uint32Array
				|	Float32Array
				|	Float64Array
				;

interface AudioContext
{
	close(): void;
}