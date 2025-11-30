
declare var Global: Window;

declare function $ID(elementId: string):		HTMLElement;
declare function $Name(elementName: string):	Element;
declare function $Tag(tagname: string):			Element;

interface ObjectConstructor
{
	isNullOrUndefined(object: any):												boolean;
	isNullUndefinedOrEmpty(object: any):										boolean;
}

interface Object
{
	clear():																	Object;
}

interface Number
{
	pad(width: number, fill?: string):											string;
	metric():																	string;
}

interface Math
{
	degrees(angle: number):														number;
	radians(angle: number):														number;
}

interface StringConstructor
{
	empty:																		string;
	space:																		string;
	nbsp:																		string;
	zwsp:																		string;
}

interface String
{
	compressWhitespace():														string;
	correctMSWord():															string;
	crc32():																	number;
	decodeUTF8():																string;
	encodeUTF8():																string;
	ellipsis(max: number):														string;
	indefiniteArticle():														string;
	isLowerCase():																boolean;
	isUpperCase():																boolean;
	levenshtein(that: string):													number;
	matchCase(text: string):													string;
	pad(width: number, fill?: string):											string;
	plural():																	string;
	possessive():																string;
	quantity(n: number):														string;
	removeWhitespace():															string;
	replacePunctuation(replacement: string):									string;
	syllables():																number;
	toCapitalCase():															string;
	toFilename():																string;
	toRegExp():																	string;
	toSmallCase():																string;
	toTitleCase():																string;
}

interface Escape
{
	HTML_BASIC:																	number;
	HTML_EXTENDED:																number;
	HTML_LINE:																	number;



	JS(text: string):															string;
	C(text: string):															string;
	HTML(text: string, option?: number):										string;
}

interface RegExpConstructor
{
	nbsp:																		RegExp;
	zwsp:																		RegExp;
}

declare function UTCDate
(	y:																			number,
	m:																			number,
	d:																			number,
	H:																			number,
	M:																			number,
	S:																			number,
	MS:																			number
):	Date;

declare var Escape: Escape;

interface DateConstructor
{
	fromString(text: string):													Date;
}

interface Date
{
	format(mask: string, utc?: boolean):										string;
	today():																	string;
	ago(prefixAgo?: string, prefixFromNow?: string):							string;
}

interface Time
{
	getMilliseconds():															number;
	getSeconds():																number;
	getMinutes():																number;
	getHours():																	number;
	getTime():																	number;
	setMilliseconds(x: number):													void;
	setSeconds(x: number):														void;
	setMinutes(x: number):														void;
	setHours(x: number):														void;
	format(mask?: string):														string;
	toString():																	string;
}

interface TimeConstructor
{
	new(h?:number, m?:number, s?:number, ms?:number):							Time;
	prototype:																	Time;
}

declare var Time: TimeConstructor;

interface Interval
{
	clicks:																		number;
	getDays():																	number;
	getHours():																	number;
	getMinutes():																number;
	getSeconds():																number;
	getMilliseconds():															number;
	totalSeconds():																number;
	totalMilliseconds():														number;
	format(mask?: string):														string;
	toString():																	string;
}

interface IntervalConstructor
{
	new():																		Interval;
	new(d: string):																Interval;
	new(d: number, h?: number, m?:number, s?:number, ms?:number):				Interval;
	prototype:																	Interval;
}

declare var Interval: IntervalConstructor;

interface Guid
{
	newGuid():																	string;
}

declare var Guid: Guid;

interface Cookies
{
	get(name: string):															string;
	add(name: string, value: string, expires?: number):							void;
	del(name: string):															void;
}

declare var Cookies: Cookies;

interface QueryString
{
	get(name: string):															string;
}

declare var QueryString: QueryString;

interface Array<T>
{
	includes(searchElement: T, fromIndex?: number):								boolean;
	remove(from: number, to?: number):											Array<T>;
	removeValue(value: any):													Array<T>;
	andComma(exclude?: T):														string;
}

interface Keycode
{
	escape:			number;
	f1:				number;
	f2:				number;
	f3:				number;
	f4:				number;
	f5:				number;
	f6:				number;
	f7:				number;
	f8:				number;
	f9:				number;
	f10:			number;
	f11:			number;
	f12:			number;
	prtScr:			number;
	scrollLock:		number;
	pause:			number;
	grave:			number;
	key1:			number;
	key2:			number;
	key3:			number;
	key4:			number;
	key5:			number;
	key6:			number;
	key7:			number;
	key8:			number;
	key9:			number;
	key0:			number;
	dash:			number;
	equals:			number;
	backspace:		number;
	tab:			number;
	q:				number;
	w:				number;
	e:				number;
	r:				number;
	t:				number;
	y:				number;
	u:				number;
	i:				number;
	o:				number;
	p:				number;
	openBracket:	number;
	closeBracket:	number;
	backSlash:		number;
	capsLock:		number;
	a:				number;
	s:				number;
	d:				number;
	f:				number;
	g:				number;
	h:				number;
	j:				number;
	k:				number;
	l:				number;
	semiColon:		number;
	quote:			number;
	enter:			number;
	shift:			number;
	z:				number;
	x:				number;
	c:				number;
	v:				number;
	b:				number;
	n:				number;
	m:				number;
	comma:			number;
	period:			number;
	slash:			number;
	ctrl:			number;
	leftWindow:		number;
	alt:			number;
	space:			number;
	rightWindow:	number;
	menu:			number;
	ins:			number;
	home:			number;
	pageUp:			number;
	del:			number;
	end:			number;
	pageDown:		number;
	arrowUp:		number;
	arrowLeft:		number;
	arrowDown:		number;
	arrowRight:		number;
	numLock:		number;
	divide:			number;
	multiply:		number;
	subtract:		number;
	numpad7:		number;
	numpad8:		number;
	numpad9:		number;
	add:			number;
	numpad4:		number;
	numpad5:		number;
	numpad6:		number;
	numpad1:		number;
	numpad2:		number;
	numpad3:		number;
	numpad0:		number;
	decimalPoint:	number;
}

declare var Keycode: Keycode;

interface Charcode
{
	[param: string]:	number;
}

declare var Charcode: Charcode;
