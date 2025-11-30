/*!*********************************************************************************************************************************************************************************
*                   Technobuddha Library                                                                                                                                           *
*        _=_        © 2005-2016 Phil Hill - All Rights Reserved                                                                                                                    *
*      q(-_-)p                                                                                                                                                                     *
*      '_) (_`      NOTICE: All information contained herein is, and remains the property of Phil Hill.  The intellectual and technical concepts contained herein are proprietary  *
*      /__/  \      to Phil Hill and may be covered by U.S. and Foreign Patents, patents in process, and are protected by trade secret or copyright law.  Dissemination of this    *
*    _(<_   / )_    information or reproduction of this material is strictly forbidden unless prior written permission is obtained from Phil Hill.                                 *
*   (__\_\_|_/__)                                                                                                                                                                  *
*                   In no event shall Phil Hill be liable to any party for direct, indirect, special, incidental or consequential damages, including lost profits, arising out of  *
*  the use of this and its documentation, even if Phil Hill has been advised of the possibility of such damage.  Phil Hill specifically disclaims any warranties, including, but   *
*  not limited to, the implied warranties of merchantability and fitness for a particular purpose.  The software and accompanying documentation, if any, provided hereunder is     *
*  provided "AS IS".  Phil Hill has no obligation to provide maintenance, support, updates, enhancements or modifications.                                                         *
*                                                                                                                                                                                  *
*  Oct 2014 0 Limited Licence is granted to Eliza corporation to include this software in their NOVA project.                                                                      *
***********************************************************************************************************************************************************************************/
/* eslint no-extend-native: 0  */
/* eslint no-var: 0 */

var Global = window;

(	function($)
	{	'use strict';

		/***************************************************************************************************************************************************************************
		*                                                                                                                                                                          *
		*    GGGGGG    LL             OOOO     BBBBBBBB        AA      LL                                                                                                          *
		*  GG      GG  LL           OO    OO   BB      BB    AA  AA    LL                                                                                                          *
		*  GG          LL          OO      OO  BB      BB  AA      AA  LL                                                                                                          *
		*  GG  GGGGGG  LL          OO      OO  BBBBBBBB    AAAAAAAAAA  LL                                                                                                          *
		*  GG      GG  LL          OO      OO  BB      BB  AA      AA  LL                                                                                                          *
		*  GG      GG  LL           OO    OO   BB      BB  AA      AA  LL                                                                                                          *
		*    GGGGGGGG  BBBBBBBB       OOOO     BBBBBBBB    AA      AA  LLLLLLLLLL                                                                                                  *
		*                                                                                                                                                                          *
		***************************************************************************************************************************************************************************/

		Object.defineProperty
		(	Global,
			'undefined',
			{
				enumerable:		false,
				writable:		false,
				configurable:	false
			}
		);

		if(!('$ID' in Global))
		{
			Object.defineProperty
			(	Global,
				'$ID',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			document.getElementById
				}
			);
		}

		if(!('$Name' in Global))
		{
			Object.defineProperty
			(	Global,
				'$Name',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(name) { return document.getElementsByName(name)[0]; }
				}
			);
		}

		if(!('$Tag' in Global))
		{
			Object.defineProperty
			(	Global,
				'$Tag',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(tag) { return document.getElementsByTagName(tag)[0]; }
				}
			);
		}

		/***************************************************************************************************************************************************************************
		*                                                                                                                                                                          *
		*      JJJJJJ    QQQQQQ    UU      UU  EEEEEEEEEE  RRRRRRRR    YY      YY                                                                                                  *
		*          JJ  QQ      QQ  UU      UU  EE          RR      RR    YY  YY                                                                                                    *
		*          JJ  QQ      QQ  UU      UU  EE          RR      RR      YY                                                                                                      *
		*          JJ  QQ      QQ  UU      UU  EEEEEE      RRRRRRRR        YY                                                                                                      *
		*          JJ  QQ  QQ  QQ  UU      UU  EE          RR  RR          YY                                                                                                      *
		*  JJ      JJ  QQ    QQQQ  UU      UU  EE          RR    RR        YY                                                                                                      *
		*    JJJJJJ      QQQQQQQQ    UUUUUU    EEEEEEEEEE  RR      RR      YY                                                                                                      *
		*                                                                                                                                                                          *
		***************************************************************************************************************************************************************************/

		$.fn.attributes	= function()
		{
			var attributes = {};

			if(this.length)
			{
				$.each
				(	this[0].attributes,
					function(index, attr)
					{
						attributes[attr.name] = attr.value;
					}
				);
			}
			return attributes;
		};

		/***************************************************************************************************************************************************************************
		*                                                                                                                                                                          *
		*     OOOO     BBBBBBBB            JJ  EEEEEEEEEE    CCCCCC  TTTTTTTTTT                                                                                                    *
		*   OO    OO   BB      BB          JJ  EE          CC            TT                                                                                                        *
		*  OO      OO  BB      BB          JJ  EE          CC            TT                                                                                                        *
		*  OO      OO  BBBBBBBB            JJ  EEEEEEE     CC            TT                                                                                                        *
		*  OO      OO  BB      BB          JJ  EE          CC            TT                                                                                                        *
		*   OO    OO   BB      BB  JJ      JJ  EE          CC            TT                                                                                                        *
		*     OOOO     BBBBBBBB      JJJJJJ    EEEEEEEEE     CCCCCCC     TT                                                                                                        *
		*                                                                                                                                                                          *
		***************************************************************************************************************************************************************************/

		if(!('isNullOrUndefined' in Object))
		{
			Object.defineProperty
			(	Object,
				'isNullOrUndefined',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(value) { return value === null || value === undefined; }
				}
			);
		}

		if(!('isNullUndefinedOrEmpty' in Object))
		{
			Object.defineProperty
			(	Object,
				'isNullUndefinedOrEmpty',
				{
					enumerable:		true,
					writable:		true,
					configurable:	true,
					value:			function(value) { return value === null || value === undefined || value === String.empty; }
				}
			);
		}


		if(!('isNullUndefinedOrWhitespace' in Object))
		{
			Object.defineProperty
			(	Object,
				'isNullUndefinedOrWhitespace',
				{
					enumerable:		true,
					writable:		true,
					configurable:	true,
					value:			function(value) { return value === null || value === undefined || (typeof value === 'string' && /^\s*$/.test(value)); }
				}
			);
		}

		if(!('clear' in Object.prototype))
		{
			Object.defineProperty
			(	Object.prototype,
				'clear',
				{
					enumerable:		false,
					writable:		true,
					configurable:	true,
					value:			function()
					{
						for(var key in this)
						{
							if(this.hasOwnProperty(key))
								delete this[key];
						}

						return this;
					}
				}
			);
		}

		/***************************************************************************************************************************************************************************
		*               ll           fff       ll    ll                                                                                                                            *
		*  pppp   ooo    l   y   y  f     i     l     l                                                                                                                            *
		*  p   p o   o   l    y y   fff         l     l                                                                                                                            *
		*  pppp  o   o   l     y    f     i     l     l                                                                                                                            *
		*  p      ooo  lllll  y     f     i   lllll lllll                                                                                                                          *
		*  p                 y                                                                                                                                                     *
		***************************************************************************************************************************************************************************/

		if(!('assign' in Object))
		{
			Object.defineProperty
			(	Object,
				'assign',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(target)
					{
						if(Object.isNullOrUndefined(target))
							throw new TypeError('Cannot convert undefined or null to object');

						var output	= Object(target);

						for(var index = 1; index < arguments.length; index++)
						{
							var source	= arguments[index];

							if(!Object.isNullOrUndefined(source))
							{
								for(var nextKey in source)
								{
									if(source.hasOwnProperty(nextKey))
										output[nextKey] = source[nextKey];
								}
							}
						}
						return output;
					}
				}
			);
		}

		if(!('getPrototypeOf' in Object))
		{
			Object.defineProperty
			(	Object,
				'getPrototypeOf',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(obj)
					{
						return obj.__proto__;						// eslint-disable-line no-proto
					}
				}
			);
		}

		if(!('is' in Object))
		{
			Object.defineProperty
			(	Object,
				'is',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(x, y)
					{
						if(x === y)
							return x !== 0 || 1 / x === 1 / y;
						else
							return Number.isNaN(x) && Number.isNaN(y);
					}
				}
			);
		}

		if(!('setPrototypeOf' in Object))
		{
			Object.defineProperty
			(	Object,
				'setPrototypeOf',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(obj, proto)
					{
						obj.__proto__ = proto;					// eslint-disable-line no-proto

						return obj;
					}
				}
			);
		}

		/***************************************************************************************************************************************************************************
		*                                                                                                                                                                          *
		*  FFFFFFFFFF  UU      UU  NN      NN    CCCCCC    TTTTTTTTTT  IIIIIIIIII     OOOO     NN      NN                                                                          *
		*  FF          UU      UU  NN      NN  CC      CC      TT          II       OO    OO   NN      NN                                                                          *
		*  FF          UU      UU  NNNN    NN  CC              TT          II      OO      OO  NNNN    NN                                                                          *
		*  FFFFF       UU      UU  NN  NN  NN  CC              TT          II      OO      OO  NN  NN  NN                                                                          *
		*  FF          UU      UU  NN    NNNN  CC              TT          II      OO      OO  NN    NNNN                                                                          *
		*  FF          UU      UU  NN      NN  CC      CC      TT          II       OO    OO   NN      NN                                                                          *
		*  FF            UUUUUU    NN      NN    CCCCCC        TT      IIIIIIIIII     OOOO     NN      NN                                                                          *
		*                                                                                                                                                                          *
		***************************************************************************************************************************************************************************/

		/***************************************************************************************************************************************************************************
		*               ll           fff       ll    ll                                                                                                                            *
		*  pppp   ooo    l   y   y  f     i     l     l                                                                                                                            *
		*  p   p o   o   l    y y   fff         l     l                                                                                                                            *
		*  pppp  o   o   l     y    f     i     l     l                                                                                                                            *
		*  p      ooo  lllll  y     f     i   lllll lllll                                                                                                                          *
		*  p                 y                                                                                                                                                     *
		***************************************************************************************************************************************************************************/

		if(!('name' in Function.prototype))
		{
			Object.defineProperty
			(	Function.prototype,
				'name',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:
					(	function()
						{
							var fnNamePrefixRegex	= /^[\S\s]*?function\s*/;
							var fnNameSuffixRegex	= /[\s\(\/][\S\s]+$/;

					return	function()
							{
								var name = String.empty;

								if(this === Function || this === Function.prototype.constructor)
								{
									name = 'Function';
								}
								else
								if(this !== Function.prototype)
								{
									name = this.toString().replace(fnNamePrefixRegex, String.empty).replace(fnNameSuffixRegex, String.empty);
								}

								return name;
							};
						}
					)()
				}
			);
		}

		//Boolean
		//Symbol
		//Error (EvalError) (InternalError) (RangeError) (ReferenceError) (SyntaxError) (TypeError) (UTIError)

		/***************************************************************************************************************************************************************************
		*                                                                                                                                                                          *
		*  NN      NN  UU      UU  NN      NN  BBBBBBBB    EEEEEEEEEE  RRRRRRRRR                                                                                                   *
		*  MM      NN  UU      YY  NNNN  NNNN  BB      BB  EE          RR       RR                                                                                                 *
		*  NNNN    NN  UU      UU  MM  MM  MM  BB      BB  EE          RR       RR                                                                                                 *
		*  NN  NN  NN  UU      UU  MM      MM  BBBBBBBB    EEEEEEEE    RRRRRRRRR                                                                                                   *
		*  NN    NNNN  UU      UU  MM      MM  BB      BB  EE          RR   RR                                                                                                     *
		*  NN      NN  UU      UU  MM      MM  BB      BB  EE          RR     RR                                                                                                   *
		*  NN      NN    UUUUUU    MM      MM  BBBBBBBB    EEEEEEEEEE  RR       RR                                                                                                 *
		*                                                                                                                                                                          *
		***************************************************************************************************************************************************************************/

		if(!('isNumber' in Number))
		{
			Object.defineProperty
			(	Number,
				'pad',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(value) { return typeof value === 'number'; }
				}
			);
		}

		if(!('pad' in Number.prototype))
		{
			Object.defineProperty
			(	Number.prototype,
				'pad',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function(width, fill)
					{
						return this.toString().pad(width, fill);
					}
				}
			);
		}

		if(!('metric' in Number.prototype))
		{
			Object.defineProperty
			(	Number.prototype,
				'metric',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function()
					{
						var m	= this;
						var s	= String.empty;

						if(m < 0)	{ s = '-'; m *= -1; }

						if(m === 0)									return m;
						if(m < 0.00000000000000000000001)			return s+(m*1000000000000000000000000).toFixed(2)	+ 'y';
						if(m < 0.0000000000000000000001)			return s+(m*1000000000000000000000000).toFixed(1)	+ 'y';
						if(m < 0.000000000000000000001)				return s+(m*1000000000000000000000000).toFixed(0)	+ 'y';
						if(m < 0.00000000000000000001)				return s+(m*1000000000000000000000).toFixed(2)		+ 'z';
						if(m < 0.0000000000000000001)				return s+(m*1000000000000000000000).toFixed(1)		+ 'z';
						if(m < 0.000000000000000001)				return s+(m*1000000000000000000000).toFixed(0)		+ 'z';
						if(m < 0.00000000000000001)					return s+(m*1000000000000000000).toFixed(2)			+ 'a';
						if(m < 0.0000000000000001)					return s+(m*1000000000000000000).toFixed(1)			+ 'a';
						if(m < 0.000000000000001)					return s+(m*1000000000000000000).toFixed(0)			+ 'a';
						if(m < 0.00000000000001)					return s+(m*1000000000000000).toFixed(2)			+ 'f';
						if(m < 0.0000000000001)						return s+(m*1000000000000000).toFixed(1)			+ 'f';
						if(m < 0.000000000001)						return s+(m*1000000000000000).toFixed(0)			+ 'f';
						if(m < 0.00000000001)						return s+(m*1000000000000).toFixed(2)				+ 'p';
						if(m < 0.0000000001)						return s+(m*1000000000000).toFixed(1)				+ 'p';
						if(m < 0.000000001)							return s+(m*1000000000000).toFixed(0)				+ 'p';
						if(m < 0.00000001)							return s+(m*1000000000).toFixed(2)					+ 'n';
						if(m < 0.0000001)							return s+(m*1000000000).toFixed(1)					+ 'n';
						if(m < 0.000001)							return s+(m*1000000000).toFixed(0)					+ 'n';
						if(m < 0.00001)								return s+(m*1000000).toFixed(2)						+ 'µ';
						if(m < 0.0001)								return s+(m*1000000).toFixed(1)						+ 'µ';
						if(m < 0.001)								return s+(m*1000000).toFixed(0)						+ 'µ';
						if(m < 0.01)								return s+(m*1000).toFixed(2)						+ 'm';
						if(m < 0.1)									return s+(m*1000).toFixed(1)						+ 'm';
						if(m < 1)									return s+(m*1000).toFixed(0)						+ 'm';
						if(m < 10)									return s+m.toFixed(2);
						if(m < 100)									return s+m.toFixed(1);
						if(m < 1000)								return s+m.toFixed(0);
						if(m < 10000)								return s+(m/1000).toFixed(2)						+ 'k';
						if(m < 100000)								return s+(m/1000).toFixed(1)						+ 'k';
						if(m < 1000000)								return s+(m/1000).toFixed(0)						+ 'k';
						if(m < 10000000)							return s+(m/1000000).toFixed(2)						+ 'M';
						if(m < 100000000)							return s+(m/1000000).toFixed(1)						+ 'M';
						if(m < 1000000000)							return s+(m/1000000).toFixed(0)						+ 'M';
						if(m < 10000000000)							return s+(m/1000000000).toFixed(2)					+ 'G';
						if(m < 10000000000)							return s+(m/1000000000).toFixed(1)					+ 'G';
						if(m < 1000000000000)						return s+(m/1000000000).toFixed(0)					+ 'G';
						if(m < 10000000000000)						return s+(m/1000000000000).toFixed(2)				+ 'T';
						if(m < 100000000000000)						return s+(m/1000000000000).toFixed(1)				+ 'T';
						if(m < 1000000000000000)					return s+(m/1000000000000).toFixed(0)				+ 'T';
						if(m < 10000000000000000)					return s+(m/1000000000000000).toFixed(2)			+ 'P';
						if(m < 100000000000000000)					return s+(m/1000000000000000).toFixed(1)			+ 'P';
						if(m < 1000000000000000000)					return s+(m/1000000000000000).toFixed(0)			+ 'P';
						if(m < 10000000000000000000)				return s+(m/1000000000000000000).toFixed(2)			+ 'E';
						if(m < 100000000000000000000)				return s+(m/1000000000000000000).toFixed(1)			+ 'E';
						if(m < 1000000000000000000000)				return s+(m/1000000000000000000).toFixed(0)			+ 'E';
						if(m < 10000000000000000000000)				return s+(m/1000000000000000000000).toFixed(2)		+ 'Z';
						if(m < 100000000000000000000000)			return s+(m/1000000000000000000000).toFixed(1)		+ 'Z';
						if(m < 1000000000000000000000000)			return s+(m/1000000000000000000000).toFixed(0)		+ 'Z';
						if(m < 10000000000000000000000000)			return s+(m/1000000000000000000000000).toFixed(2)	+ 'Y';
						if(m < 100000000000000000000000000)			return s+(m/1000000000000000000000000).toFixed(1)	+ 'Y';
					/*	if(m < 1000000000000000000000000000)*/		return s+(m/1000000000000000000000000).toFixed(0)	+ 'Y';
					}
				}
			);
		}

		/***************************************************************************************************************************************************************************
		*               ll           fff       ll    ll                                                                                                                            *
		*  pppp   ooo    l   y   y  f     i     l     l                                                                                                                            *
		*  p   p o   o   l    y y   fff         l     l                                                                                                                            *
		*  pppp  o   o   l     y    f     i     l     l                                                                                                                            *
		*  p      ooo  lllll  y     f     i   lllll lllll                                                                                                                          *
		*  p                 y                                                                                                                                                     *
		***************************************************************************************************************************************************************************/

		if(!('EPSILON' in Number))
		{
			Object.defineProperty
			(	Number,
				'EPSILON',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			2.2204460492503130808472633361816E-16
				}
			);
		}

		if(!('MAX_SAFE_INTEGER' in Number))
		{
			Object.defineProperty
			(	Number,
				'MAX_SAFE_INTEGER',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			9007199254740991
				}
			);
		}

		if(!('MIN_SAFE_INTEGER' in Number))
		{
			Object.defineProperty
			(	Number,
				'MIN_SAFE_INTEGER',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			-9007199254740991
				}
			);
		}

		if(!('isFinite' in Number))
		{
			Object.defineProperty
			(	Number,
				'isFinite',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(value)
					{
						return typeof value === 'number' && isFinite(value);
					}
				}
			);
		}

		if(!('isInteger' in Number))
		{
			Object.defineProperty
			(	Number,
				'isInteger',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(value)
					{
						return Number.isFinite(value) && value >= Number.MIN_SAFE_INTEGER && value <= Number.MAX_SAFE_INTEGER && Math.floor(value) === value;
					}
				}
			);
		}

		if(!('isNaN' in Number))
		{
			Object.defineProperty
			(	Number,
				'isNaN',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(value)
					{
						return value !== value;				// eslint-disable-line no-self-compare
					}
				}
			);
		}

		if(!('isSafeInteger' in Number))
		{
			Object.defineProperty
			(	Number,
				'isSafeInteger',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(value)
					{
						return Number.isInteger(value) && Math.abs(value) <= Number.MAX_SAFE_INTEGER;
					}
				}
			);
		}

		if(!('parseFloat' in Number))
		{
			Object.defineProperty
			(	Number,
				'parseFloat',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			parseFloat
				}
			);
		}

		if(!('parseInt' in Number))
		{
			Object.defineProperty
			(	Number,
				'parseInt',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			parseInt
				}
			);
		}

		/***************************************************************************************************************************************************************************
		*                                                                                                                                                                          *
		*  MM      MM      AA      TTTTTTTTTT  HH      HH                                                                                                                          *
		*  MMMM  MMMM    AA  AA        TT      HH      HH                                                                                                                          *
		*  MM  MM  MM  AA      AA      TT      HH      HH                                                                                                                          *
		*  MM      MM  AAAAAAAAAA      TT      HHHHHHHHHH                                                                                                                          *
		*  MM      MM  AA      AA      TT      HH      HH                                                                                                                          *
		*  MM      MM  AA      AA      TT      HH      HH                                                                                                                          *
		*  MM      MM  AA      AA      TT      HH      HH                                                                                                                          *
		*                                                                                                                                                                          *
		***************************************************************************************************************************************************************************/

		if(!('degrees' in Math))
		{
			Object.defineProperty
			(	Math,
				'degrees',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(angle)
					{
						return 180 * angle / Math.PI;
					}
				}
			);
		}

		if(!('radians' in Math))
		{
			Object.defineProperty
			(	Math,
				'radians',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(angle)
					{
						return Math.PI * angle / 180;
					}
				}
			);
		}

		/***************************************************************************************************************************************************************************
		*               ll           fff       ll    ll                                                                                                                            *
		*  pppp   ooo    l   y   y  f     i     l     l                                                                                                                            *
		*  p   p o   o   l    y y   fff         l     l                                                                                                                            *
		*  pppp  o   o   l     y    f     i     l     l                                                                                                                            *
		*  p      ooo  lllll  y     f     i   lllll lllll                                                                                                                          *
		*  p                 y                                                                                                                                                     *
		***************************************************************************************************************************************************************************/

		if(!('acosh' in Math))
		{
			Object.defineProperty
			(	Math,
				'acosh',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(x)
					{
						return Math.log(x + Math.sqrt(x * x - 1));
					}
				}
			);
		}

		if(!('asinh' in Math))
		{
			Object.defineProperty
			(	Math,
				'asinh',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(x)
					{
						return x === -Infinity ? x : Math.log(x + Math.sqrt(x * x + 1));
					}
				}
			);
		}

		if(!('atanh' in Math))
		{
			Object.defineProperty
			(	Math,
				'atanh',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(x)
					{
						return Math.log((1 + x) / (1 - x)) / 2;
					}
				}
			);
		}

		if(!('cbrt' in Math))
		{
			Object.defineProperty
			(	Math,
				'cbrt',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(x)
					{
						var c	= Math.pow(Math.abs(x), 1 / 3);
						return x < 0 ? -c : c;
					}
				}
			);
		}

		if(!('clz32' in Math))
		{
			Object.defineProperty
			(	Math,
				'clz32',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:
					(	function()
						{
							var ud;
							var table	=
							[
								32, 31,  0, 16,  0, 30,  3,  0, 15,  0,  0,  0, 29, 10,  2,  0,
								0,   0, 12, 14, 21,  0, 19,  0,  0, 28,  0, 25,  0,  9,  1,  0,
								17,  0,  4, ud,  0,  0, 11,  0, 13, 22, 20,  0, 26,  0,  0, 18,
								5,   0,  0, 23,  0, 27,  0,  6,  0, 24,  7,  0,  8,  0,  0,  0
							];

							// Adapted from an algorithm in Hacker's Delight, page 103.
					return	function(x)
							{
								// Note that the variables may not necessarily be the same.
								// 1. Let v = ToUint32(x).
								var v = Number(x) >>> 0;
								// 2. Let v be the number of leading zero bits in the 32-bit binary representation of n.
								v |= v >>> 1;
								v |= v >>> 2;
								v |= v >>> 4;
								v |= v >>> 8;
								v |= v >>> 16;
								v = table[Math.imul(v, 0x06EB14F9) >>> 26];
								// Return v.
								return v;
							};
						}
					)()
				}
			);
		}

		if(!('cosh' in Math))
		{
			Object.defineProperty
			(	Math,
				'cosh',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(angle)
					{
						var e = Math.exp(angle);

						return (e + 1 / e) / 2;
					}
				}
			);
		}

		if(!('expm1' in Math))
		{
			Object.defineProperty
			(	Math,
				'expm1',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(x)
					{
						return Math.exp(x) - 1;
					}
				}
			);
		}

		if(!('fround' in Math))
		{
			Object.defineProperty
			(	Math,
				'fround',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:
					(	function(array)
						{
					return	function(x)
							{
								return array[0] = x, array[0];
							};
						}
					)(new Float32Array(1))
				}
			);
		}

		if(!('hypot' in Math))
		{
			Object.defineProperty
			(	Math,
				'hypot',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(/*...*/)
					{
						var y		= 0;
						var length	= arguments.length;

						for(var i = 0; i < length; i++)
						{
							if(arguments[i] === Infinity || arguments[i] === -Infinity)
								return Infinity;
							y += arguments[i] * arguments[i];
						}
						return Math.sqrt(y);
					}
				}
			);
		}

		if(!('imul' in Math))
		{
			Object.defineProperty
			(	Math,
				'imul',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(a, b)
					{
						var ah	= (a >>> 16) & 0xffff;
						var al	= a & 0xffff;
						var bh	= (b >>> 16) & 0xffff;
						var bl	= b & 0xffff;

						// the shift by 0 fixes the sign on the high part
						// the final |0 converts the unsigned value into a signed value
						return ((al * bl) + (((ah * bl + al * bh) << 16) >>> 0) | 0);
					}
				}
			);
		}

		if(!('log1p' in Math))
		{
			Object.defineProperty
			(	Math,
				'log1p',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(x)
					{
						return Math.log(1 + x);
					}
				}
			);
		}

		if(!('sign' in Math))
		{
			Object.defineProperty
			(	Math,
				'sign',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(x)
					{
						x = +x;
						return (x === 0 || Number.isNaN(x)) ? x : x > 0 ? 1 : -1;
					}
				}
			);
		}

		if(!('sinh' in Math))
		{
			Object.defineProperty
			(	Math,
				'sinh',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(angle)
					{
						var y = Math.exp(angle);

					return (y - 1 / y) / 2;
					}
				}
			);
		}

		if(!('tanh' in Math))
		{
			Object.defineProperty
			(	Math,
				'tanh',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(angle)
					{
						if(angle === Infinity)
							return 1;
						else
						if(angle === -Infinity)
							return -1;
						else
						{
							var e = Math.exp(2 * angle);

							return (e - 1) / (e + 1);
						}
					}
				}
			);
		}

		if(!('trunc' in Math))
		{
			Object.defineProperty
			(	Math,
				'trunc',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(x)
					{
						return x < 0 ? Math.ceil(x) : Math.floor(x);
					}
				}
			);
		}

		/***************************************************************************************************************************************************************************
		*                                                                                                                                                                          *
		*    SSSSSS    TTTTTTTTTT  RRRRRRRR    IIIIIIIIII  NN      NN    GGGGGG                                                                                                    *
		*  SS      SS      TT      RR      RR      II      NN      NN  GG      GG                                                                                                  *
		*    SS            TT      RR      RR      II      NNNN    NN  GG                                                                                                          *
		*      SS          TT      RRRRRRRR        TT      NN  NN  NN  GG    GGGG                                                                                                  *
		*        SS        TT      RR  RR          II      NN    NNNN  GG      GG                                                                                                  *
		*  SS      SS      TT      RR    RR        II      NN      NN  GG      GG                                                                                                  *
		*    SSSSSS        TT      RR      RR  IIIIIIIIII  NN      NN    GGGGGGGG                                                                                                  *
		*                                                                                                                                                                          *
		***************************************************************************************************************************************************************************/

		if(!('empty' in String))
		{
			Object.defineProperty
			(	String,
				'empty',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			''
				}
			);
		}

		if(!('space' in String))
		{
			Object.defineProperty
			(	String,
				'space',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			' '
				}
			);
		}

		if(!('nbsp' in String))
		{
			Object.defineProperty
			(	String,
				'nbsp',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			'\u00A0'
				}
			);
		}

		if(!('zwsp' in String))
		{
			Object.defineProperty
			(	String,
				'zwsp',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			'\u200B'
				}
			);
		}

		if(!('isString' in String))
		{
			Object.defineProperty
			(	String,
				'isString',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(text) { return typeof text === 'string' }
				}
			);
		}

		if(!('compressWhitespace' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'compressWhitespace',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function()
					{
						return this.replace(/\s+/g, String.space);
					}
				}
			);
		}

		if(!('correctMSWord' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'correctMSWord',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function()
					{
						return this
						.replace(/\u00A9|\u1680|\u180E|\u2000|\u2001|\u2002|\u2003|\u2004|\u2005|\u2006|\u2007|\u2008|\u2009|\u200A|\u200B|\u202F|\u205F|\u2060|\u3000|\uFEFF/g, ' ')
																							//(U+00A0) NO-BREAK SPACE								=> Space
																							//(U+1680) OGHHAM SPACE									=> Space
																							//(U+180E) MONGOLIAN VOWEL SEPARATOR					=> Space
																							//(U+2000) EN QUAD										=> Space
																							//(U+2001) EM QUAD										=> Space
																							//(U+2002) EN SPACE										=> Space
																							//(U+2003) EM SPACE										=> Space
																							//(U+2004) THREE-PER_EM SPACE							=> Space
																							//(U+2005) FOUR-PER-EM SPACE							=> Space
																							//(U+2006) FIX-PER_EM SPACE								=> Space
																							//(U+2007) FIGURE SPACE									=> Space
																							//(U+2008) PUNCTUATION SPACE							=> Space
																							//(U+2009) THIN SPACE									=> Space
																							//(U+200A) HAIR SPACE									=> Space
																							//(U+200B) ZERO WITH SPACE								=> Space
																							//(U+202F) NARROW NO-BREAK SPACE						=> Space
																							//(U+205F) MEDIUM MATHEMATICAL SPACE					=> Space
																							//(U+2060) WORD JOINER									=> Space
																							//(U+3000) IDEOGRAPHIC SPACE							=> Space
																							//(U+FEFF) ZERO WIDTH NO-BREAK SPACE					=> Space
						.replace(/\u0096|\u00AD\u2010|\u2011|\u2012\u2013|\u2014|\u2015|\u2017|\u2053/g, '-')
																							//(U+0096) START OF GUARDED AREA						=> Dash
																							//(U+00AD) SOFT HYPHEN									=> Dash
																							//(U+2010) HYPHEN										=> Dash
																							//(U+2011) NON-BREAKING HYPHEN							=> Dash
																							//(U+2012) FIGURE DASH									=> Dash
																							//(U+2013) EN DASH										=> Dash
																							//(U+2014) EM DASH										=> Dash
																							//(U+2015) HORIZONTAL BAR								=> Dash
																							//(U+2017) DOUBLE LOW LINE								=> Dash
																							//(U+2053) SWING DASH									=> Dash
						.replace(/\u0091|\u0092|\u2018|\u2019|\u201A|\u201B|\u2039|\u203A/g, "'")
																							//(U+0091) PRIVATE USE ONE								=> Apostrophe
																							//(U+0091) PRIVATE USE TWO								=> Apostrophe
																							//(U+2018) LEFT SINGLE QUOTATION MARK					=> Apostrophe
																							//(U+2019) RIGHT SINGLE QUOTATION MARK					=> Apostrophe
																							//(U+201A) SINGLE LOW-9 QUOTATION MARK					=> Apostrophe
																							//(U+201B) SINGLE HIGH-REVERSED-9 QUOTATION MARK		=> Apostrophe
																							//(U+2039) SINGLE LEFT-POINTING ANGLE QUOTATION MARK	=> Apostrophe
																							//(U+203A) SINGLE RIGHT-POINTING ANGLE QUOTATION MARK	=> Apostrophe
						.replace(/\u00AB|\u00BB|\u201C|\u201D|\u201E|\u201F/g, '"')
																							//(U+00AB) LEFT-POINTING DOUBLE ANGLE QUOTATION MARK	=> Quote
																							//(U+00BB) RIGHT-POINTING DOUBLE ANGLE QUOTATION MARK	=> Quote
																							//(U+201C) LEFT DOUBLE QUOTATION MARK					=> Quote
																							//(U+201D) RIGHT DOUBLE QUOTATION MARK					=> Quote
																							//(U+201E) DOUBLE LOW-9 QUOTATION MARK					=> Quote
																							//(U+201F) DOUBLE HIGH-REVERSED-9 QUOTATION MARK		=> Quote

						.replace(/\u00A9/g, '(C)')											//(U+00A9) COPYRIGHT SIGN								=> (C)
						.replace(/\u00AE/g, '(R)')											//(U+00AE) REGISTERED SIGN								=> (R)
						.replace(/\u00BC/g, '1/4')											//(U+00BC) VULGAR FRACTION ONE QUARTER					=> 1/4
						.replace(/\u00BD/g, '1/2')											//(U+00BD) VULGAR FRACTION ONE HALF						=> 1/2
						.replace(/\u00BE/g, '3/4')											//(U+00BE) VULGAR FRACTION THREE QUARTERS				=> 3/4
						.replace(/\u2026/g, '...')											//(U+2026) HORIZONTAL ELLIPSIS							=> ...
						.replace(/\u20AC/g, '(E)')											//(U+20AC) EURO SIGN									=> (R)
						.replace(/\u2122/g, '(TM)')											//(U+2122) TRADE MARK SIGN								=> (TM)
						.replace(/\u2190/g, '<--')											//(U+2190) LEFTWARDS ARROW								=> <--
						.replace(/\u2192/g, '-->')											//(U+2192) RIGHTWARDS ARROW								=> -->
						.replace(/\u21D0/g, '<==')											//(U+21D0) LEFTWARDS DOUBLE ARROW						=> <==
						.replace(/\u21D2/g, '==>')											//(U+21D2) RIGHTWARDS DOUBLE ARROW						=> ==>
						.replace(/\u21D4/g, '<=>')											//(U+21D4) LEFT RIGHT DOUBLE ARROW						=> <=>
						.replace(/\u2639/g, ':(')											//(U+2639) WHITE FROWING FACE							=> :(
						.replace(/\u263A/g, ':)')											//(U+263A) WHITE SMILING FACE							=> :)
					}
				}
			);
		}

		if(!('crc32' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'crc32',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:
					(	function()
						{
							var c;
							var crcTable	= [];

							for(var n = 0; n < 256; ++n)
							{
								c = n;
								for(var k = 0; k < 8; ++k)
								{
									c = ((c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1));
								}
								crcTable[n] = c;
							}

					return	function()
							{
								var crc	= -1;

								for(var i = 0; i < this.length; ++i)
									crc = (crc >>> 8) ^ crcTable[(crc ^ this.charCodeAt(i)) & 0xFF];

								return (crc ^ -1) >>> 0;
							};
						}
					)()
				}
			);
		}

		if(!('decodeUTF8' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'decodeUTF8',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function()
					{
						var result	= String.empty;

						for(var i = 0; i < this.length; ++i)
						{
							var c0	= this.charCodeAt(i);
							var c1;
							var c2;
							var c3;

							if(c0 > 0x007F)
							{
								if(c0 > 0x00BF && c0 < 0x00E0)
								{
									c1	= this.charCodeAt(++i);
									if(i >= this.length)
										throw new Error('incomplete 2-byte sequence');

									c0 = (c0 & 0x001F) << 6 | (c1 & 0x003F);
								}
								else
								if(c0 >= 0x00E0 && c0 < 0x00F0)
								{
									c1	= this.charCodeAt(++i);
									c2	= this.charCodeAt(++i);
									if(i >= this.length)
										throw new Error('incomplete 3-byte sequence');

									c0 = (c0 & 0x000F) << 12 | (c1 & 0x003F) << 6 | (c2 & 0x003F);
								}
								else
								if(c0 >= 0x00F0 && c0 < 0x00F8)
								{
									c1	= this.charCodeAt(++i);
									c2	= this.charCodeAt(++i);
									c3	= this.charCodeAt(++i);
									if(i >= this.length)
										throw new Error('incomplete 4 byte sequence');

									c0 = (c0 & 0x000f) << 18 | (c1 & 0x003F) << 12 | (c2 & 0x003F) << 6 | (c3 & 0x003F);
								}
								else
									throw new Error('unknown multibyte start 0x' + c0.toString(16) + ' @' + i);
							}

							if(c0 <= 0xFFFF)
								result += String.fromCharCode(c0);
							else
							if(c0 <= 0x0010FFFF)
							{
								c0 -= 0x00010000;
								result += String.fromCharCode(c0 >> 10 | 0xD800) + String.fromCharCode(c0 & 0x03FF | 0xDC00);
							}
							else
								throw new Error('code point 0x' + c0.toStirng(16) + ' exceeds UTF-16 reach');
						}

						return result;
					}
				}
			);
		}

		if(!('encodeUTF8' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'encodeUTF8',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function()
					{
						var result	= String.empty;

						for(var i = 0; i < this.length; ++i)
						{
							var c0	= this.charCodeAt(i);

							if(c0 < 0x0080)
								result += this[i];
							else
							if(c0 < 0x0800)
								result += String.fromCharCode(c0 >> 6 | 0xC0) + String.fromCharCode(c0 & 0x3F | 0x80);
							else
							if(c0 >= 0xD800 && c0 < 0xDC00)
							{
								if(++i >= this.length)
									throw new Error('Incomplete surrogate pair @' + i);

								var c1 = this.charCodeAt(i);
								if(c1 < 0xDC00 || c1 > 0xDFFF)
									throw new Error('invalid surrogate pair @' + i);

								c0 = 0x10000 + ((c0 & 0x03FF) << 10) + (c1 & 0x03FF);
								result += String.fromCharCode((c0 >> 18) | 0xF0) + String.fromCharCode(((c0 >> 12) & 0x3F) | 0x80) + String.fromCharCode(((c0 >> 6) & 0x3F) | 0x80) + String.fromCharCode((c0 & 0x3f) | 0x80);
							}
							else
								result += String.fromCharCode((c0 >> 12) | 0xE0) + String.fromCharCode(((c0 >> 6) & 0x3F) | 0x80) + String.fromCharCode((c0 & 0x3F) | 0x80);
						}

						return result;
					}
				}
			);
		}

		if(!('ellipsis' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'ellipsis',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function(max)
					{
						return this.length > max ? this.substr(0, max - 1) + '…' : this;
					}
				}
			);
		}

		if(!('indefiniteArticle' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'indefiniteArticle',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function()
					{
						var	c	= this[0].toLowerCase();

						return (c === 'a' || c === 'e' || c === 'i' || c === 'o' || c === 'u' ? 'an ' : 'a ') + this;
					}
				}
			);
		}

		if(!('isLowerCase' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'isLowerCase',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function()
					{
						return this.toLowerCase() === this;
					}
				}
			);
		}

		//https://msdn.microsoft.com/query/dev14.query?appId=Dev14IDEF1&l=EN-US&k=k(System.Char.IsPunctuation);k(TargetFrameworkMoniker-.NETFramework,Version%3Dv4.6.1);k(DevLang-csharp)&rd=true
		if(!('isPunctuation' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'isPunctuation',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function()
					{
						for(var i = 0; i < this.length; ++i)
						{
							var	c	= this.charCodeAt[i];

							if
							(	(c >= 0x0021 && c <= 0x0023)	//0021 EXCLAMATION MARK													!
																//0022 QUOTATION MARK													"
																//0023 NUMBER SIGN														#
							||	(c >= 0x0025 && c <= 0x002A)	//0025 PERCENT SIGN														%
																//0026 AMPERSAND														&
																//0027 APOSTROPHE														'
																//0028 LEFT PARENTHESIS													(
																//0029 RIGHT PARENTHESIS												)
																//002A ASTERISK															*
							||	(c >= 0x002C && c <= 0x002F)	//002C COMMA															,
																//002D HYPHEN-MINUS														-
																//002E FULL STOP														.
																//002F SOLIDUS															/
							||	(c >= 0x003A && c <= 0x003B)	//003A COLON															:
																//003B SEMICOLON														;
							||	(c >= 0x003F && c <= 0x0040)	//003F QUESTION MARK													?
																//0040 COMMERCIAL AT													@
							||	(c >= 0x005B && c <= 0x005D)	//005B LEFT SQUARE BRACKET												[
																//005C REVERSE SOLIDUS													\
																//005E RIGHT SQUARE BRACKET												]
							||	(c === 0x005F)					//005F LOW LINE															_
							||	(c === 0x007B)					//007B LEFT CURLY BRACKET												{
							||	(c === 0x007D)					//007D RIGHT CURLY BRACKET												}
							||	(c === 0x00A1)					//00A1 INVERTED EXCLAMATION MARK										¡
							||	(c === 0x00AB)					//00AB LEFT-POINTING DOUBLE ANGLE QUOTATION MARK						«
							||	(c === 0x00AD)					//00AD SOFT HYPHEN									­					­­
							||	(c === 0x00B7)					//00B7 MIDDLE DOT														·
							||	(c === 0x00BB)					//00BB RIGHT-POINTING DOUBLE ANGLE QUOTATION MARK						»
							||	(c === 0x00BF)					//00BF INVERTED QUESTION MARK											¿
							||	(c === 0x037E)					//037E GREEK QUESTION MARK												;
							||	(c === 0x0387)					//0387 GREEK ANO TELEIA													?
							||	(c >= 0x055A && c <= 0x055F)	//055A ARMENIAN APOSTROPHE												?
																//055B ARMENIAN EMPHASIS MARK											?
																//055C ARMENIAN EXCLAMATION MARK										?
																//055E ARMENIAN COMMA													?
																//055F ARMENIAN QUESTION MARK											?
							||	(c >= 0x0589 && c <= 0x058A)	//0589 ARMENIAN FULL STOP												:
																//058A ARMENIAN HYPHEN													?
							||	(c === 0x05BE)					//05BE HEBREW PUNCTUATION MAQAF											?
							||	(c === 0x05C0)					//05C0 HEBREW PUNCTUATION PASEQ											?
							||	(c === 0x05C3)					//05C3 HEBREW PUNCTUATION SOF PASUQ										?
							||	(c === 0x05C6)					//05C6 HEBREW PUNCTUATION NUN HAFUKHA									?
							||	(c >= 0x05F3 && c <= 0x05F4)	//05F3 HEBREW PUNCTUATION GERESH										?
																//05F4 HEBREW PUNCTUATION GERSHAYIM										?
							||	(c >= 0x060C && c <= 0x060D)	//060C ARABIC COMMA														?
																//060D ARABIC DATE SEPARATOR											?
							||	(c === 0x061B)					//061B ARABIC SEMICOLON													?
							||	(c >= 0x061E && c <= 0x061F)	//061E ARABIC TRIPLE DOT PUNCTUATION MARK								?
																//061F ARABIC QUESTION MARK												?
							||	(c >= 0x066A && c <= 0x066D)	//066A ARABIC PERCENT SIGN												%
																//066B ARABIC DECIMAL SEPARATOR											?
																//066C ARABIC THOUSANDS SEPARATOR										?
																//066D ARABIC FIVE POINTED STAR											?
							||	(c === 0x06D4)					//06D4 ARABIC FULL STOP													?
							||	(c >= 0x0700 && c <= 0x070D)	//0700 SYRIAC END OF PARAGRAPH											?
																//0701 SYRIAC SUPRALINEAR FULL STOP										?
																//0702 SYRIAC SUBLINEAR FULL STOP										?
																//0703 SYRIAC SUPRALINEAR COLON											?
																//0704 SYRIAC SUBLINEAR COLON											?
																//0705 SYRIAC HORIZONTAL COLON											?
																//0706 SYRIAC COLON SKEWED LEFT											?
																//0707 SYRIAC COLON SKEWED RIGHT										?
																//0708 SYRIAC SUPRALINEAR COLON SKEWED LEFT								?
																//0709 SYRIAC SUBLINEAR COLON SKEWED RIGHT								?
																//070A SYRIAC CONTRACTION												?
																//070B SYRIAC HARKLEAN OBELUS											?
																//070C SYRIAC HARKLEAN METOBELUS										?
																//070D SYRIAC HARKLEAN ASTERISCUS										?
							||	(c >= 0x07F7 && c <= 0x07F9)	//07F7 NKO SYMBOL GBAKURUNEN											?
																//07F8 NKO COMMA														?
																//07F9 NKO EXCLAMATION MARK												?
							||	(c >= 0x0964 && c <= 0x0965)	//0964 DEVANAGARI DANDA													?
																//0965 DEVANAGARI DOUBLE DANDA											?
							||	(c === 0x0970)					//0970 DEVANAGARI ABBREVIATION SIGN										?
							||	(c === 0x0DF4)					//0DF4 SINHALA PUNCTUATION KUNDDALIYA									?
							||	(c >= 0x0E4F && c <= 0x0E5B)	//0E4F THAI CHARACTER FONGMAN											?
																//0E50 THAI DIGIT ZERO													?
																//0E51 THAI DIGIT ONE													?
																//0E52 THAI DIGIT TWO													?
																//0E53 THAI DIGIT THREE													?
																//0E54 THAI DIGIT FOUR													?
																//0E55 THAI DIGIT FIVE													?
																//0E56 THAI DIGIT SIX													?
																//0E57 THAI DIGIT SEVEN													?
																//0E58 THAI DIGIT EIGHT													?
																//0E59 THAI DIGIT NINE													?
																//0E5A THAI CHARACTER ANGKHANKHU										?
																//0E5B THAI CHARACTER KHOMUT											?
							||	(c >= 0x0F04 && c <= 0x0F12)	//0F04 TIBETAN MARK INITIAL YIG MGO MDUN MA								?
																//0F05 TIBETAN MARK CLOSING YIG MGO SGAB MA								?
																//0F06 TIBETAN MARK CARET YIG MGO PHUR SHAD MA							?
																//0F07 TIBETAN MARK YIG MGO TSHEG SHAD MA								?
																//0F08 TIBETAN MARK SBRUL SHAD											?
																//0F09 TIBETAN MARK BSKUR YIG MGO										?
																//0F0A TIBETAN MARK BKA- SHOG YIG MGO									?
																//0F0B TIBETAN MARK INTERSYLLABIC TSHEG									?
																//0F0C TIBETAN MARK DELIMITER TSHEG BSTAR								?
																//0F0D TIBETAN MARK SHAD												?
																//0F0E TIBETAN MARK NYIS SHAD											?
																//0F0F TIBETAN MARK TSHEG SHAD											?
																//0F10 TIBETAN MARK NYIS TSHEG SHAD										?
																//0F11 TIBETAN MARK RIN CHEN SPUNGS SHAD								?
																//0F12 TIBETAN MARK RGYA GRAM SHAD										?
							|| (c >= 0x0F3A && c <= 0x0F3D)		//0F3A TIBETAN MARK GUG RTAGS GYON										?
																//0F3B TIBETAN MARK GUG RTAGS GYAS										?
																//0F3C TIBETAN MARK ANG KHANG GYON										?
																//0F3D TIBETAN MARK ANG KHANG GYAS										?
							|| (c === 0x0F85)					//0F85 TIBETAN MARK PALUTA												?
							|| (c >= 0x0FD0 && c <= 0x0FD1)		//0FD0 TIBETAN MARK BSKA- SHOG GI MGO RGYAN								?
																//0FD1 TIBETAN MARK MNYAM YIG GI MGO RGYAN								?
							|| (c >= 0x104A && c <= 0x104F)		//104A MYANMAR SIGN LITTLE SECTION										?
																//104B MYANMAR SIGN SECTION												?
																//104C MYANMAR SYMBOL LOCATIVE											?
																//104D MYANMAR SYMBOL COMPLETED											?
																//104E MYANMAR SYMBOL AFOREMENTIONED									?
																//104F MYANMAR SYMBOL GENITIVE											?
							|| (c === 0x10FB)					//10FB GEORGIAN PARAGRAPH SEPARATOR										?
							|| (c >= 0x1361 && c <= 0x1368)		//1361 ETHIOPIC WORDSPACE												?
																//1362 ETHIOPIC FULL STOP												?
																//1363 ETHIOPIC COMMA													?
																//1364 ETHIOPIC SEMICOLON												?
																//1365 ETHIOPIC COLON													?
																//1366 ETHIOPIC PREFACE COLON											?
																//1367 ETHIOPIC QUESTION MARK											?
																//1368 ETHIOPIC PARAGRAPH SEPARATOR										?
							|| (c >= 0x166D && c <= 0x166E)		//166D CANADIAN SYLLABICS CHI SIGN										?
																//166E CANADIAN SYLLABICS FULL STOP										?
							|| (c >= 0x169B && c <= 0x169C)		//169B OGHAM FEATHER MARK												?
																//169C OGHAM REVERSED FEATHER MARK										?
							|| (c >= 0x16EB && c <= 0x16ED)		//16EB RUNIC SINGLE PUNCTUATION											?
																//16EC RUNIC MULTIPLE PUNCTUATION										?
																//16ED RUNIC CROSS PUNCTUATION											?
							|| (c >= 0x1735 && c <= 0x1736)		//1735 PHILIPPINE SINGLE PUNCTUATION									?
																//1736 PHILIPPINE DOUBLE PUNCTUATION									?
							|| (c >= 0x17D4 && c <= 0x17D6)		//17D4 KHMER SIGN KHAN													?
																//17D5 KHMER SIGN BARIYOOSAN											?
																//17D6 KHMER SIGN CAMNUC PII KUUH										?
							|| (c >= 0x17D8 && c <= 0x17DA)		//17D8 KHMER SIGN BEYYAL												?
																//17D9 KHMER SIGN PHNAEK MUAN											?
																//17DA KHMER SIGN KOOMUUT												?
							|| (c >= 0x1800 && c <= 0x180A)		//1800 MONGOLIAN BIRGA													?
																//1801 MONGOLIAN ELLIPSIS												?
																//1802 MONGOLIAN COMMA													?
																//1803 MONGOLIAN FULL STOP												?
																//1804 MONGOLIAN COLON													?
																//1805 MONGOLIAN FOUR DOTS												?
																//1806 MONGOLIAN TODO SOFT HYPHEN										?
																//1807 MONGOLIAN SIBE SYLLABLE BOUNDARY MARKER							?
																//1808 MONGOLIAN MANCHU COMMA											?
																//1809 MONGOLIAN MANCHU FULL STOP										?
																//180A MONGOLIAN NIRUGU													?
							|| (c >= 0x1944 && c <= 0x1945)		//1944 LIMBU EXCLAMATION MARK											?
																//1945 LIMBU QUESTION MARK												?
							|| (c >= 0x19DE && c <= 0x19DF)		//19DE NEW TAI LUE SIGN LAE												?
																//19DF NEW TAI LUE SIGN LAEV											?
							|| (c >= 0x1A1E && c <= 0x1A1F)		//1A1E BUGINESE PALLAWA													?
																//1A1F BUGINESE END OF SECTION											?
							|| (c >= 0x1B5A && c <= 0x1B60)		//1B5A BALINESE PANTI													?
																//1B5B BALINESE PAMADA													?
																//1B5C BALINESE WINDU													?
																//1B5D BALINESE CARIK PAMUNGKAH											?
																//1B5E BALINESE CARIK SIKI												?
																//1B5F BALINESE CARIK PAREREN											?
																//1B60 BALINESE PAMENENG												?
							|| (c >= 0x2010 && c <= 0x2027)		//2010 HYPHEN															-
																//2011 NON-BREAKING HYPHEN												-
																//2012 FIGURE DASH														?
																//2013 EN DASH															–
																//2014 EM DASH															—
																//2015 HORIZONTAL BAR													?
																//2016 DOUBLE VERTICAL LINE												?
																//2017 DOUBLE LOW LINE													=
																//2018 LEFT SINGLE QUOTATION MARK										‘
																//2019 RIGHT SINGLE QUOTATION MARK										’
																//201A SINGLE LOW-9 QUOTATION MARK										‚
																//201B SINGLE HIGH-REVERSED-9 QUOTATION MARK							?
																//201C LEFT DOUBLE QUOTATION MARK										“
																//201D RIGHT DOUBLE QUOTATION MARK										”
																//201E DOUBLE LOW-9 QUOTATION MARK										„
																//201F DOUBLE HIGH-REVERSED-9 QUOTATION MARK							?
																//2020 DAGGER															†
																//2021 DOUBLE DAGGER													‡
																//2022 BULLET															•
																//2023 TRIANGULAR BULLET												?
																//2024 ONE DOT LEADER													·
																//2025 TWO DOT LEADER													?
																//2026 HORIZONTAL ELLIPSIS												…
																//2027 HYPHENATION POINT												?
							|| (c >= 0x2030 && c <= 0x2043)		//2030 PER MILLE SIGN													‰
																//2031 PER TEN THOUSAND SIGN											?
																//2032 PRIME															'
																//2033 DOUBLE PRIME														?
																//2034 TRIPLE PRIME														?
																//2035 REVERSED PRIME													`
																//2036 REVERSED DOUBLE PRIME											?
																//2037 REVERSED TRIPLE PRIME											?
																//2038 CARET															?
																//2039 SINGLE LEFT-POINTING ANGLE QUOTATION MARK						‹
																//203A SINGLE RIGHT-POINTING ANGLE QUOTATION MARK						›
																//203B REFERENCE MARK													?
																//203C DOUBLE EXCLAMATION MARK											?
																//203D INTERROBANG														?
																//203E OVERLINE															?
																//203F UNDERTIE															?
																//2040 CHARACTER TIE													?
																//2041 CARET INSERTION POINT											?
																//2042 ASTERISM															?
																//2043 HYPHEN BULLET													?
							|| (c >= 0x2045 && c <= 0x2051)		//2045 LEFT SQUARE BRACKET WITH QUILL									?
																//2046 RIGHT SQUARE BRACKET WITH QUILL									?
																//2047 DOUBLE QUESTION MARK												?
																//2048 QUESTION EXCLAMATION MARK										?
																//2049 EXCLAMATION QUESTION MARK										?
																//204A TIRONIAN SIGN ET													?
																//204B REVERSED PILCROW SIGN											?
																//204C BLACK LEFTWARDS BULLET											?
																//204D BLACK RIGHTWARDS BULLET											?
																//204E LOW ASTERISK														?
																//204F REVERSED SEMICOLON												?
																//2050 CLOSE UP															?
																//2051 TWO ASTERISKS ALIGNED VERTICALLY									?
							|| (c >= 0x2053 && c <= 0x205E)		//2053 SWUNG DASH														?
																//2054 INVERTED UNDERTIE												?
																//2055 FLOWER PUNCTUATION MARK											?
																//2056 THREE DOT PUNCTUATION											?
																//2057 QUADRUPLE PRIME													?
																//2058 FOUR DOT PUNCTUATION												?
																//2059 FIVE DOT PUNCTUATION												?
																//205A TWO DOT PUNCTUATION												?
																//205B FOUR DOT MARK													?
																//205C DOTTED CROSS														?
																//205D TRICOLON															?
																//205E VERTICAL FOUR DOTS												?
							|| (c >= 0x207D && c <= 0x207E)		//207D SUPERSCRIPT LEFT PARENTHESIS										?
																//207E SUPERSCRIPT RIGHT PARENTHESIS									?
							|| (c >= 0x208D && c <= 0x208E)		//208D SUBSCRIPT LEFT PARENTHESIS										?
																//208E SUBSCRIPT RIGHT PARENTHESIS										?
							|| (c >= 0x2329 && c <= 0x232A)		//2329 LEFT-POINTING ANGLE BRACKET										<
																//232A RIGHT-POINTING ANGLE BRACKET										>
							|| (c >= 0x2768 && c <= 0x2775)		//2768 MEDIUM LEFT PARENTHESIS ORNAMENT									?
																//2769 MEDIUM RIGHT PARENTHESIS ORNAMENT								?
																//276A MEDIUM FLATTENED LEFT PARENTHESIS ORNAMENT						?
																//276B MEDIUM FLATTENED RIGHT PARENTHESIS ORNAMENT						?
																//276C MEDIUM LEFT-POINTING ANGLE BRACKET ORNAMENT						?
																//276D MEDIUM RIGHT-POINTING ANGLE BRACKET ORNAMENT						?
																//276E HEAVY LEFT-POINTING ANGLE QUOTATION MARK ORNAMENT				?
																//276F HEAVY RIGHT-POINTING ANGLE QUOTATION MARK ORNAMEN			T	?
																//2770 HEAVY LEFT-POINTING ANGLE BRACKET ORNAMENT						?
																//2771 HEAVY RIGHT-POINTING ANGLE BRACKET ORNAMENT						?
																//2772 LIGHT LEFT TORTOISE SHELL BRACKET ORNAMENT						?
																//2773 LIGHT RIGHT TORTOISE SHELL BRACKET ORNAMENT						?
																//2774 MEDIUM LEFT CURLY BRACKET ORNAMENT								?
																//2775 MEDIUM RIGHT CURLY BRACKET ORNAMENT								?
							|| (c >= 0x27C5 && c <= 0x27C6)		//27C5 LEFT S-SHAPED BAG DELIMITER										?
																//27C6 RIGHT S-SHAPED BAG DELIMITER										?
							|| (c >= 0x27E6 && c <= 0x27EB)		//27E6 MATHEMATICAL LEFT WHITE SQUARE BRACKET							?
																//27E7 MATHEMATICAL RIGHT WHITE SQUARE BRACKET							?
																//27E8 MATHEMATICAL LEFT ANGLE BRACKET									?
																//27E9 MATHEMATICAL RIGHT ANGLE BRACKET									?
																//27EA MATHEMATICAL LEFT DOUBLE ANGLE BRACKET							?
																//27EB MATHEMATICAL RIGHT DOUBLE ANGLE BRACKET							?
							|| (c >= 0x2983 && c <= 0x2998)		//2983 LEFT WHITE CURLY BRACKET											?
																//2984 RIGHT WHITE CURLY BRACKET										?
																//2985 LEFT WHITE PARENTHESIS											?
																//2986 RIGHT WHITE PARENTHESIS											?
																//2987 Z NOTATION LEFT IMAGE BRACKET									?
																//2988 Z NOTATION RIGHT IMAGE BRACKET									?
																//2989 Z NOTATION LEFT BINDING BRACKET									?
																//298A Z NOTATION RIGHT BINDING BRACKET									?
																//298B LEFT SQUARE BRACKET WITH UNDERBAR								?
																//298C RIGHT SQUARE BRACKET WITH UNDERBAR								?
																//298D LLEFT SQUARE BRACKET WITH TICK IN TOP CORNER						?
																//298E RIGHT SQUARE BRACKET WITH TICK IN BOTTOM CORNER					?
																//298F LEFT SQUARE BRACKET WITH TICK IN BOTTOM CORNER					?
																//2990 RIGHT SQUARE BRACKET WITH TICK IN TOP CORNER						?
																//2991 LEFT ANGLE BRACKET WITH DOT										?
																//2992 RIGHT ANGLE BRACKET WITH DOT										?
																//2993 LEFT ARC LESS-THAN BRACKET										?
																//2994 RIGHT ARC GREATER-THAN BRACKET									?
																//2995 DOUBLE LEFT ARC GREATER-THAN BRACKET								?
																//2996 DOUBLE RIGHT ARC LESS-THAN BRACKET								?
																//2997 LEFT BLACK TORTOISE SHELL BRACKET								?
																//2998 RIGHT BLACK TORTOISE SHELL BRACKET								?
							|| (c >= 0x29D8 && c <= 0x29DB)		//29D8 LEFT WIGGLY FENCE												?
																//29D9 RIGHT WIGGLY FENCE												?
																//29DA LEFT DOUBLE WIGGLY FENCE											?
																//29DB RIGHT DOUBLE WIGGLY FENCE										?
							|| (c >= 0x29FC && c <= 0x29FD)		//29FC LEFT-POINTING CURVED ANGLE BRACKET								?
																//29FD RIGHT-POINTING CURVED ANGLE BRACKET								?
							|| (c >= 0x2CF9 && c <= 0x2CFC)		//2CF9 COPTIC OLD NUBIAN FULL STOP										?
																//2CFA COPTIC OLD NUBIAN DIRECT QUESTION MARK							?
																//2CFB COPTIC OLD NUBIAN INDIRECT QUESTION MARK							?
																//2CFC COPTIC OLD NUBIAN VERSE DIVIDER									?
							|| (c >= 0X2CFE && c <= 0x2CFF)		//2CFE COPTIC FULL STOP													?
																//2CFF COPTIC MORPHOLOGICAL DIVIDER										?
							|| (c >= 0x2E00 && c <= 0x2E17)		//2E00 RIGHT ANGLE SUBSTITUTION MARKER									?
																//2E01 RIGHT ANGLE DOTTED SUBSTITUTION MARKER							?
																//2E02 LEFT SUBSTITUTION BRACKET										?
																//2E03 RIGHT SUBSTITUTION BRACKET										?
																//2E04 LEFT DOTTED SUBSTITUTION BRACKET									?
																//2E05 RIGHT DOTTED SUBSTITUTION BRACKET								?
																//2E06 RAISED INTERPOLATION MARKER										?
																//2E07 RAISED DOTTED INTERPOLATION MARKER								?
																//2E08 DOTTED TRANSPOSITION MARKER										?
																//2E09 LEFT TRANSPOSITION BRACKET										?
																//2E0A RIGHT TRANSPOSITION BRACKET										?
																//2E0B RAISED SQUARE													?
																//2E0C LEFT RAISED OMISSION BRACKET										?
																//2E0D RIGHT RAISED OMISSION BRACKET									?
																//2E0E EDITORIAL CORONIS												?
																//2E0F PARAGRAPHOS														?
																//2E10 FORKED PARAGRAPHOS												?
																//2E11 REVERSED FORKED PARAGRAPHOS										?
																//2E12 HYPODIASTOLE														?
																//2E13 DOTTED OBELOS													?
																//2E14 DOWNWARDS ANCORA													?
																//2E15 UPWARDS ANCORA													?
																//2E16 DOTTED RIGHT-POINTING ANGLE										?
																//2E17 DOUBLE OBLIQUE HYPHEN											?
							|| (c >= 0x2E1C && c <= 0x2E1D)		//2E1C LEFT LOW PARAPHRASE BRACKET										?
																//2E1D RIGHT LOW PARAPHRASE BRACKET										?
							|| (c >= 0x3000 && c <= 0x3003)		//3000 IDEOGRAPHIC SPACE
																//3001 IDEOGRAPHIC COMMA												?
																//3002 IDEOGRAPHIC FULL STOP											?
																//3003 DITTO MARK														?
							|| (c >= 0x3008 && c <= 0x3011)		//3008 LEFT ANGLE BRACKET												<
																//3009 RIGHT ANGLE BRACKET												>
																//300A LEFT DOUBLE ANGLE BRACKET										«
																//300B RIGHT DOUBLE ANGLE BRACKET										»
																//300C LEFT CORNER BRACKET												?
																//300D RIGHT CORNER BRACKET												?
																//300E LEFT WHITE CORNER BRACKET										?
																//300F RIGHT WHITE CORNER BRACKET										?
																//3010 LEFT BLACK LENTICULAR BRACKET									?
																//3011 RIGHT BLACK LENTICULAR BRACKET									?
							|| (c >= 0x3014 && c <= 0x301F)		//3014 LEFT TORTOISE SHELL BRACKET										?
																//3015 RIGHT TORTOISE SHELL BRACKET										?
																//3016 LEFT WHITE LENTICULAR BRACKET									?
																//3017 RIGHT WHITE LENTICULAR BRACKET									?
																//3018 LEFT WHITE TORTOISE SHELL BRACKET								?
																//3019 RIGHT WHITE TORTOISE SHELL BRACKET								?
																//301A LEFT WHITE SQUARE BRACKET										[
																//301B RIGHT WHITE SQUARE BRACKET										]
																//301C WAVE DASH														?
																//301D REVERSED DOUBLE PRIME QUOTATION MARK								?
																//301E DOUBLE PRIME QUOTATION MARK										?
																//301F LOW DOUBLE PRIME QUOTATION MARK									?
							|| (c === 0x3030)					//3030 WAVY DASH														?
							|| (c === 0x30A0)					//30A0 KATAKANA-HIRAGANA DOUBLE HYPHEN									?
							|| (c === 0x30FB)					//30FB KATAKANA MIDDLE DOT												·
							|| (c >= 0xA874 && c <= 0xA877)		//A874 PHAGS-PA SINGLE HEAD MARK										?
																//A875 PHAGS-PA DOUBLE HEAD MARK										?
																//A876 PHAGS-PA MARK SHAD												?
																//A877 PHAGS-PA MARK DOUBLE SHAD										?
							|| (c >= 0xFD3E && c <= 0xFD3F)		//FD3E ORNATE LEFT PARENTHESIS											?
																//FD3F ORNATE RIGHT PARENTHESIS											?
							|| (c >= 0xFE10 && c <= 0xFE19)		//FE10 PRESENTATION FORM FOR VERTICAL COMMA								?
																//FE11 PRESENTATION FORM FOR VERTICAL IDEOGRAPHIC COMMA					?
																//FE12 PRESENTATION FORM FOR VERTICAL IDEOGRAPHIC FULL STOP				?
																//FE13 PRESENTATION FORM FOR VERTICAL COLON								?
																//FE14 PRESENTATION FORM FOR VERTICAL SEMICOLON							?
																//FE15 PRESENTATION FORM FOR VERTICAL EXCLAMATION MARK					?
																//FE16 PRESENTATION FORM FOR VERTICAL QUESTION MARK						?
																//FE17 PRESENTATION FORM FOR VERTICAL LEFT WHITE LENTICULAR BRACKET		?
																//FE18 PRESENTATION FORM FOR VERTICAL RIGHT WHITE LENTICULAR BRAKCET	?
																//FE19 PRESENTATION FORM FOR VERTICAL HORIZONTAL ELLIPSIS				?
							|| (c >= 0xFE30 && c <= 0xFE52)		//FE30 PRESENTATION FORM FOR VERTICAL TWO DOT LEADER					?
																//FE31 PRESENTATION FORM FOR VERTICAL EM DASH							?
																//FE32 PRESENTATION FORM FOR VERTICAL EN DASH							?
																//FE33 PRESENTATION FORM FOR VERTICAL LOW LINE							?
																//FE34 PRESENTATION FORM FOR VERTICAL WAVY LOW LINE						?
																//FE35 PRESENTATION FORM FOR VERTICAL LEFT PARENTHESIS					?
																//FE36 PRESENTATION FORM FOR VERTICAL RIGHT PARENTHESIS					?
																//FE37 PRESENTATION FORM FOR VERTICAL LEFT CURLY BRACKET				?
																//FE38 PRESENTATION FORM FOR VERTICAL RIGHT CURLY BRACKET				?
																//FE39 PRESENTATION FORM FOR VERTICAL LEFT TORTOISE SHELL BRACKET		?
																//FE3A PRESENTATION FORM FOR VERTICAL RIGHT TORTOISE SHELL BRACKET		?
																//FE3B PRESENTATION FORM FOR VERTICAL LEFT BLACK LENTICULAR BRACKET		?
																//FE3C PRESENTATION FORM FOR VERTICAL RIGHT BLACK LENTICULAR BRACKET	?
																//FE3D PRESENTATION FORM FOR VERTICAL LEFT DOUBLE ANGLE BRACKET			?
																//FE3E PRESENTATION FORM FOR VERTICAL RIGHT DOUBLE ANGLE BRACKET		?
																//FE3F PRESENTATION FORM FOR VERTICAL LEFT ANGLE BRACKET				?
																//FE40 PRESENTATION FORM FOR VERTICAL RIGHT ANGLE BRACKET				?
																//FE41 PRESENTATION FORM FOR VERTICAL LEFT CORNER BRACKET				?
																//FE42 PRESENTATION FORM FOR VERTICAL RIGHT CORNER BRACKET				?
																//FE43 PRESENTATION FORM FOR VERTICAL LEFT WHITE CORNER BRACKET			?
																//FE44 PRESENTATION FORM FOR VERTICAL RIGHT WHITE CORNER BRACKET		?
																//FE45 SESAME DOT														?
																//FE46 WHITE SESAME DOT													?
																//FE47 PRESENTATION FORM FOR VERTICAL LEFT SQUARE BRACKET				?
																//FE48 PRESENTATION FORM FOR VERTICAL RIGHT SQUARE BRACKET				?
																//FE49 DASHED OVERLINE													?
																//FE4A CENTRELINE OVERLINE												?
																//FE4B WAVY OVERLINE													?
																//FE4C DOUBLE WAVY OVERLINE												?
																//FE4D DASHED LOW LINE													?
																//FE4E CENTRELINE LOW LINE												?
																//FE4F WAVY LOW LINE													?
																//FE50 SMALL COMMA														?
																//FE51 SMALL IDEOGRAPHIC COMMA											?
																//FE52 SMALL FULL STOP													?
							|| (c >= 0xFE54 && c <= 0xFE61)		//FE54 SMALL SEMICOLON													?
																//FE55 SMALL COLON														?
																//FE56 SMALL QUESTION MARK												?
																//FE57 SMALL EXCLAMATION MARK											?
																//FE58 SMALL EM DASH													?
																//FE59 SMALL LEFT PARENTHESIS											?
																//FE5A SMALL RIGHT PARENTHESIS											?
																//FE5B SMALL LEFT CURLY BRACKET											?
																//FE5C SMALL RIGHT CURLY BRACKET										?
																//FE5D SMALL LEFT TORTOISE SHELL BRACKET								?
																//FE5E SMALL RIGHT TORTOISE SHELL BRACKET								?
																//FE5F SMALL NUMBER SIGN												?
																//FE60 SMALL AMPERSAND													?
																//FE61 SMALL ASTERISK													?
							|| (c === 0xFE63)					//FE63 SMALL HYPHEN-MINUS												?
							|| (c === 0xFE68)					//FE68 SMALL EQUALS SIGN												?
							|| (c >= 0xFE6A && c <= 0xFE6B)		//FE6A SMALL PERCENT SIGN												?
																//FE6B SMALL COMMERCIAL AT												?
							|| (c >= 0xFF01 && c <= 0xFF03)		//FF01 FULLWIDTH EXCLAMATION MARK										!
																//FF02 FULLWIDTH QUOTATION MARK											"
																//FF03 FULLWIDTH NUMBER SIGN											#
							|| (c >= 0xFF05 && c <= 0xFF0A)		//FF05 FULLWIDTH PERCENT SIGN											%
																//FF06 FULLWIDTH AMPERSAND												&
																//FF07 FULLWIDTH APOSTROPHE												'
																//FF08 FULLWIDTH LEFT PARENTHESIS										(
																//FF09 FULLWIDTH RIGHT PARENTHESIS										)
																//FF0A FULLWIDTH ASTERISK												*
							|| (c >= 0xFF0C && c <= 0xFF0F)		//FF0C FULLWIDTH COMMA													,
																//FF0D FULLWIDTH HYPHEN-MINUS											-
																//FF0E FULLWIDTH FULL STOP												.
																//FF0F FULLWIDTH SOLIDUS												/
							|| (c >= 0xFF1A && c <= 0xFF1B)		//FF1A FULLWIDTH COLON													:
																//FF1B FULLWIDTH SEMICOLON												;
							|| (c >= 0xFF1F && c <= 0xFF20)		//FF1F FULLWIDTH QUESTION MARK											?
																//FF20 FULLWIDTH COMMERCIAL AT											@
							|| (c >= 0xFF3B && c <= 0xFF3D)		//FF3B FULLWIDTH LEFT SQUARE BRACKET									[
																//FF3C FULLWIDTH REVERSE SOLIDUS										\
																//FF3D FULLWIDTH RIGHT SQUARE BRACKET									]
							|| (c === 0xFF3F)					//FF3F FULLWIDTH LOW LINE												_
							|| (c === 0xFF5B)					//FF5B FULLWIDTH LEFT CURLY BRACKET										{
							|| (c === 0xFF5D)					//FF5D FULLWIDTH RIGHT CURLY BRACKET									}
							|| (c >= 0xFF5F && c <= 0xFF65)		//FF5F FULLWIDTH LEFT WHITE PARENTHESIS									?
																//FF60 FULLWIDTH RIGHT WHITE PARENTHESIS								?
																//FF61 HALFWIDTH IDEOGRAPHIC FULL STOP									?
																//FF62 HALFWIDTH LEFT CORNER BRACKET									?
																//FF63 HALFWIDTH RIGHT CORNER BRACKET									?
																//FF64 HALFWIDTH IDEOGRAPHIC COMMA										?
																//FF65 HALFWIDTH KATAKANA MIDDLE DOT									?
							)
							{
								continue;
							}
							else
								return false;
						}

						return true;
					}
				}
			);
		}

		if(!('isUpperCase' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'isUpperCase',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function()
					{
						return this.toUpperCase() === this;
					}
				}
			);
		}


		if(!('isWhitespace' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'isWhitespace',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function()
					{
						return /^\s*$/.test(this)
					}
				}
			);
		}

		if(!('levenshtein' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'levenshtein',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function(that)
					{
						if(this === null && that === null)	return 0;
						if(this === null)					return that.length;
						if(that === null)					return this.length;

						var current = [];
						var prev;
						var value;

						for(var i = 0; i <= that.length; i++)
						{
							for(var j = 0; j <= this.length; j++)
							{
								if(i && j)
								{
									if(this.charAt(j - 1) === that.charAt(i - 1))
										value = prev;
									else
										value = Math.min(current[j], current[j - 1], prev) + 1;
								}
								else
									value = i + j;

								prev = current[j];
								current[j] = value;
							}
						}

						return current.pop();
					}
				}
			);
		}

		if(!('matchCase' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'matchCase',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function(text)
					{
						text = String(text);
						if(this.length === 1)
						{
							if(text.isUpperCase())
								return this.toUpperCase();
							else
								return this.toLowerCase();
						}

						var c1 = text[0];
						var c2 = text[1];

						if(c1.isUpperCase() && c2.isUpperCase())
							return this.toUpperCase();
						else
						if(c1.isUpperCase())
							return this.substr(0, 1).toUpperCase() + this.substr(1).toLowerCase();
						else
							return this.toLowerCase();
					}
				}
			);
		}

		if(!('pad' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'pad',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function(width, fill)
					{
						return this.length >= (width || 2) ? this : (fill || '0').repeat((width || 2) - this.length) + this;
					}
				}
			);
		}

		if(!('plural' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'plural',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:
					(	function()
						{
							var _plurals	=
							{
								'aircraft':			'aircraft',
								'alumnus':			'aalumni',
								'analysis':			'analyses',
								'antenna':			'antennae',				//antennas
								'appendix':			'appendices',
								'aquarium':			'aquaria',
								'axis':				'axes',
								'baby':				'babies',
								'bacterium':		'bacteria',
								'basis':			'bases',
								'beau':				'beaux',
								'bison':			'bison',
								'bureau':			'bureaus',				//bureaux
								'cactus':			'cacti',
								'calf':				'calves',
								'chateau':			'chateaux',
								'child':			'children',
								'cod':				'cod',
								'corpus':			'corpora',
								'cirriculm':		'curricula',
								'criterion':		'ceiteria',
								'crisis':			'crises',
								'curriculum':		'curricula',
								'datum':			'data',
								'daughter-in-law':	'daughters-in-law',
								'deer':				'deer',
								'diagnosis':		'diagnoses',
								'die':				'dice',
								'domino':			'dominoes',
								'dwarf':			'dwarves',
								'echo':				'echoes',
								'elf':				'elves',
								'elk':				'elk',
								'ellpsis':			'ellipses',
								'emphasis':			'emphases',
								'fireman':			'firemen',
								'fish':				'fish',
								'focus':			'focui',				//focuses
								'foot':				'feet',
								'formula':			'formulae',				//formulas
								'fungus':			'fungi',				//funguses
								'genus':			'genera',
								'goose':			'geese',
								'hair':				'hair',
								'half':				'halves',
								'hero':				'heroes',
								'hippopotamus':		'hippopotami',
								'hoof':				'hooves',
								'hypothesis':		'hypotheses',
								'index':			'indeces',				//indexes
								'is':				'are',
								'knife':			'knives',
								'leaf':				'leaves',
								'life':				'lives',
								'loaf':				'loaves',
								'louse':			'lice',
								'man':				'men',
								'mango':			'mangoes',
								'matrix':			'matrices',				//matrixes
								'means':			'means',
								'medium':			'media',
								'memorandum':		'memoranda',
								'moose':			'moose',
								'motto':			'mottoes',
								'mouse':			'mice',
								'mud':				'mud',
								'nebula':			'nebulae',
								'neurosis':			'neuroses',
								'nucleus':			'nuculei',
								'oasis':			'oases',
								'octupus':			'octupi',
								'offspring':		'offspring',
								'ox':				'oxen',
								'paralysis':		'paralyses',
								'parenthesis':		'parentheses',
								'person':			'people',
								'phenomenon':		'phenomena',
								'plateau':			'plateaux',
								'policeman':		'policemen',
								'potato':			'potatoes',
								'quiz':				'quizzes',
								'radius':			'radii',
								'runner-up':		'runners-up',
								'salmon':			'salmon',
								'scarf':			'scarves',
								'schoolchild':		'schoolchildren',
								'series':			'series',
								'sheaf':			'sheaves',
								'sheep':			'sheep',
								'shelf':			'shelves',
								'son-in-law':		'sons-in-law',
								'species':			'species',
								'stimulus':			'stimuli',
								'stratum':			'strata',
								'syllabus':			'syllabui',
								'synopsis':			'synopses',
								'synthesis':		'syntheses',
								'tableau':			'tableaux',					//tableaus
								'thesis':			'theses',
								'thief':			'thieves',
								'this':				'these',
								'tomato':			'tomatoes',
								'tooth':			'teeth',
								'tornado':			'tornadoes',
								'trout':			'trout',
								'veto':				'vetoes',
								'vertebra':			'vertebrae',
								'vita':				'vitae',
								'volcano':			'volcanoes',
								'warf':				'warves',
								'wife':				'wives',
								'woman':			'women',
								'workman':			'workmen',
							};

					return	function()
							{
								var lc		= this.toLowerCase();
								var last1	= lc.substr(lc.length - 1, 1);
								var last2	= lc.substr(lc.length - 2, 2);
								var ptext	= _plurals[lc]
								||	(	last1 === 's'  || last1 === 'z'  || last2 === 'ch' || last2 === 'sh' || last1 === 'x'
										?	lc + 'es'
										:	last2 === 'ay' || last2 === 'ey' || last2 === 'iy' || last2 === 'oy' || last2 === 'uy'
										?	lc + 's'
										:	last1 === 'y'
										?	lc.substr(0, lc.length - 1) + 'ies'
										:	lc + 's'
									);

								return ptext.matchCase(this);
							};
						}
					)()
				}
			);
		}

		if(!('possessive' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'possessive',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function()
					{
						var last	= this[this.length - 1];

						if(last === 's' || last === 'S')
							return this + "'";
						else
						if(last >= 'A' && last <= 'Z')
							return this + "'S";
						else
							return this + "'s";
					}
				}
			);
		}

		if(!('quantity' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'quantity',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function(n)
					{
						return n > 1 ? this.plural() : this;
					}
				}
			);
		}

		if(!('removeWhitespace' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'removeWhitespace',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function()
					{
						return this.replace(/\s+/g, String.empty);
					}
				}
			);
		}

		if(!('replacePunctuation' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'replacePunctuation',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:
					(	function()
						{
							var punctRE = /[\u2000-\u206F\u2E00-\u2E7F\\'!"#\$%&\(\)\*\+,\-\.\/:;<=>\?@\[\]\^_`\{\|\}~]+/g;

					return	function(replacement)
							{
								return this.replace(punctRE, Object.isNullOrUndefined(replacement) ? String.space : replacement).trim().toLowerCase();
							};
						}
					)()
				}
			);
		}

		if(!('syllables' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'syllables',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function()
					{
						var words	= this.replace(/\s+/g, ' ').split(' ');
						var count	= 0;

						words.forEach
						(	function(word)
							{
								if(word.length <= 3)
									count++;
								else
								{
									word = word.toLowerCase();
									word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, String.empty).replace(/^y/, String.empty);
									count += word.match(/[aeiouy]{1,2}/g).length;
								}
							}
						);

						return count;
					}
				}
			);
		}

		if(!('toCapitalCase' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'toCapitalCase',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function()
					{
						return this[0].toUpperCase() + this.substr(1);
					}
				}
			);
		}

		if(!('toCapitalWordsCase' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'toCapitalWordsCase',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function()
					{
						return this.replace(/\b\W/g, function(l) { return l.toUpperCase(); });
					}
				}
			);
		}

		if(!('toFilename' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'toFilename',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function()
					{
						return this.replace(/[/\\:*?"<>|_]+/g, '_');
					}
				}
			);
		}

		if(!('toRegExp' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'toRegExp',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function()
					{
						var result	= String.empty;

						for(var i = 0; i < this.length; ++i)
						{
							var c = this.charAt(i);

							switch(c)
							{
								case '\\':		result += '\\\\';	break;
								case '.':		result += '\\.';	break;
								case '+':		result += '\\+';	break;
								case '*':		result += '\\*';	break;
								case '?':		result += '\\?';	break;
								case '{':		result += '\\{';	break;
								case '}':		result += '\\}';	break;
								case '[':		result += '\\[';	break;
								case ']':		result += '\\]';	break;
								case '^':		result += '\\^';	break;
								case '$':		result += '\\$';	break;
								case ':':		result += '\\:';	break;
								case '(':		result += '\\(';	break;
								case ')':		result += '\\)';	break;
								case '=':		result += '\\=';	break;
								case '!':		result += '\\!';	break;
								case '|':		result += '\\|';	break;
								case ',':		result += '\\,';	break;
								default:		result += c;		break;
							}
						}
						return result;
					}
				}
			);
		}

		if(!('toSmallCase' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'toSmallCase',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function()
					{
						return this[0].toLowerCase() + this.substr(1);
					}
				}
			);
		}

		if(!('toSmallWordsCase' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'toSmallWordsCase',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function()
					{
						return this.replace(/\b\W/g, function(l) { return l.toLowerCase(); });
					}
				}
			);
		}

		/*
		 * Title Case
		 *
		 * Ported to JavaScript By John Resig - http://ejohn.org/ - 21 May 2008
		 * Original by John Gruber - http://daringfireball.net/ - 10 May 2008
		 * License: http://www.opensource.org/licenses/mit-license.php
		 */
		if(!('toTitleCase' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'toTitleCase',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:
					(	function()
						{
							var small	= '(a|an|and|as|at|but|by|en|for|if|in|of|on|or|the|to|with|v[.]?|via|vs[.]?)';
							var punct	= '([!"#$%&\'()*+,./:;<=>?@[\\\\\\]^_`{|}~-]*“‘’”)';

							function lower(word)	{ return word.toLowerCase(); }
							function upper(word)	{ return word.substr(0, 1).toUpperCase() + word.substr(1); }

					return	function()
							{
								var parts = [];
								var split = /[:.;?!] |(?: |^)["’”]/g;
								var index = 0;

								for(;;)
								{
									var m = split.exec(this);

									parts.push(this.substring(index, m ? m.index : this.length)
									.replace
									(	/\b([A-Za-z][a-z.'Õ]*)\b/g,
										function(all)
										{
											return /[A-Za-z]\.[A-Za-z]/.test(all) ? all : upper(all);
										}
									)
									.replace(RegExp('\\b' + small + '\\b', 'ig'), lower)
									.replace
									(	RegExp('^' + punct + small + '\\b', 'ig'),
										function(all, p, word)
										{
											return p + upper(word);
										}
									)
									.replace(RegExp('\\b' + small + punct + '$', 'ig'), upper));

									index = split.lastIndex;

									if(m) parts.push(m[0]);
									else
										break;
								}

								return parts.join(String.empty).replace(/ V(s?)\. /ig, ' v$1. ').replace(/(['’])S\b/ig, '$1s').replace(/\b(AT&T|Q&A)\b/ig, function(all) { return all.toUpperCase(); });
							};
						}
					)()
				}
			);
		}

		/***************************************************************************************************************************************************************************
		*               ll           fff       ll    ll                                                                                                                            *
		*  pppp   ooo    l   y   y  f     i     l     l                                                                                                                            *
		*  p   p o   o   l    y y   fff         l     l                                                                                                                            *
		*  pppp  o   o   l     y    f     i     l     l                                                                                                                            *
		*  p      ooo  lllll  y     f     i   lllll lllll                                                                                                                          *
		*  p                 y                                                                                                                                                     *
		***************************************************************************************************************************************************************************/

		/* http://mths.be/fromcodepoint v0.1.0 by @mathias */
		if(!('fromCodePoint' in String))
		{
			Object.defineProperty
			(	String,
				'fromCodePoint',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function()
					{
						var MAX_SIZE		= 0x4000;
						var codeUnits		= [];
						var highSurrogate;
						var lowSurrogate;
						var index			= -1;
						var length			= arguments.length;

						if(!length)
							return String.empty;
						var result			= String.empty;

						while(++index < length)
						{
							var codePoint	= Number(arguments[index]);

							if(!Number.isFinite(codePoint) || codePoint < 0 || codePoint > 0x10FFFF || Math.floor(codePoint) !== codePoint)
								throw RangeError('Invalid code point: ' + codePoint);

							if(codePoint <= 0xFFFF)			// BMP code point
								codeUnits.push(codePoint);
							else							// Astral code point; split in surrogate halves
							{
								codePoint		-= 0x10000;
								highSurrogate	 = (codePoint >> 10) + 0xD800;
								lowSurrogate	 = (codePoint % 0x400) + 0xDC00;
								codeUnits.push(highSurrogate, lowSurrogate);
							}
							if(index + 1 === length || codeUnits.length > MAX_SIZE)
							{
								result += String.fromCharCode.apply(null, codeUnits);
								codeUnits.length = 0;
							}
						}
						return result;
					}
				}
			);
		}

		/* http://mths.be/codepointat v0.1.0 by @mathias */
		if(!('codePointAt' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'codePointAt',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function(position)
					{
						if(Object.isNullOrUndefined(this))
							throw TypeError();

						var string	= String(this);
						var size	= string.length;
						var index	= position ? Number(position) : 0;

						if(Number.isNaN(index))
							index = 0;

						// Account for out-of-bounds indices:
						if(index < 0 || index >= size)
							return undefined;
						// Get the first code unit
						var first	= string.charCodeAt(index);
						var second;

						if(first >= 0xD800 && first <= 0xDBFF && size > index + 1)  // check if it’s the start of a surrogate pair and there is a next code unit
						{
							second = string.charCodeAt(index + 1);
							if(second >= 0xDC00 && second <= 0xDFFF)				/// low surrogate
								return (first - 0xD800) * 0x400 + second - 0xDC00 + 0x10000;
						}
						else
							return first;
					}
				}
			);
		}

		if(!('endsWith' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'endsWith',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function(searchString, position)
					{
						var subjectString = this.toString();

						if(typeof position !== 'number' || !Number.isFinite(position) || Math.floor(position) !== position || position > subjectString.length)
							position = subjectString.length;

						position		-= searchString.length;
						var lastIndex	 = subjectString.indexOf(searchString, position);

						return lastIndex !== -1 && lastIndex === position;
					}
				}
			);
		}

		if(!('includes' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'includes',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function(search, start)
					{
						if(typeof start !== 'number')
							start = 0;

						if(start + search.length > this.length)
							return false;
						else
							return this.indexOf(search, start) !== -1;
					}
				}
			);
		}

		//String.prototype.normalize is HUGE

		if(!('repeat' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'repeat',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function(count)
					{
						if(Object.isNullOrUndefined(this))
							throw TypeError();

						if(Number.isNaN(count))
							count = 0;

						var str	= this.toString();
						count	= Math.floor(count);

						if(count < 0)
							throw RangeError('repeat count must be non-negative');
						if(count === Infinity)
							throw new RangeError('repeat count must be less than infinity');
						if(str.length === 0 || count === 0)
							return String.empty;
						// Ensuring count is a 31-bit integer allows us to heavily optimize the
						// main part. But anyway, most current (August 2014) browsers can't handle
						// strings 1 << 28 chars or longer, so:
						if(str.length * count >= (1 << 28))
							throw RangeError('repeat count must not overflow maximum string size');

						var rpt		= String.empty;

						for(;;)
						{
							if((count & 1) === 1)
								rpt += str;
							count >>>= 1;
							if(count === 0)
								break;
							str += str;		// eslint-disable-line no-self-assign
						}
						return rpt;
					}
				}
			);
		}

		if(!('startsWith' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'startsWith',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function(searchString, position)
					{
						return this.substr(position || 0, searchString.length) === searchString;
					}
				}
			);
		}

		if(!('trimLeft' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'trimLeft',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function()
					{
						return this.replace(/^\s+/, String.empty);
					}
				}
			);
		}

		if(!('trimRight' in String.prototype))
		{
			Object.defineProperty
			(	String.prototype,
				'trimRight',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function()
					{
						return this.replace(/\s+$/, String.empty);
					}
				}
			);
		}

		/***************************************************************************************************************************************************************************
		*                                                                                                                                                                          *
		*  EEEEEEEEEE    SSSSSS      CCCCCC        AA      PPPPPPPP    EEEEEEEEEEE                                                                                                 *
		*  EE          SS      SS  CC      CC    AA  AA    PP      PP  EE                                                                                                          *
		*  EE            SS        CC          AA      AA  PP      PP  EE                                                                                                          *
		*  EEEEEE          SS      CC          AAAAAAAAAA  PPPPPPPP    EEEEEE                                                                                                      *
		*  EE                SS    CC          AA      AA  PP          EE                                                                                                          *
		*  EE          SS      SS  CC      CC  AA      AA  PP          EE                                                                                                          *
		*  EEEEEEEEEE    SSSSSS      CCCCCC    AA      AA  PP          EEEEEEEEEEE                                                                                                 *
		*                                                                                                                                                                          *
		***************************************************************************************************************************************************************************/

		if(!('Escape' in Global))
		{
			Object.defineProperty
			(	Global,
				'Escape',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function() { throw new Error('Escape is not a callable function'); }
				}
			);

			Object.defineProperties
			(	Escape,
				{
					'JS':
					{
						enumerable:		true,
						writable:		false,
						configurable:	false,
						value:			function(text)
						{
							var result	= String.empty;

							text = String(text);

							for(var i = 0; i < text.length; ++i)
							{
								var c = text.charAt(i);

								switch(c)
								{
									case '\0':	result += '\\0';	break;
									case '\b':	result += '\\b';	break;
									case '\f':	result += '\\f';	break;
									case '\n':	result += '\\n';	break;
									case '\r':	result += '\\r';	break;
									case '\t':	result += '\\t';	break;
									case '\v':	result += '\\v';	break;
									case '\\':	result += '\\\\';	break;
									case '\'':	result += '\\\'';	break;
									case '\"':	result += '\\\"';	break;
									default:
									{
										var u = c.charCodeAt(0);

										if(u < 32 || (u > 126 && u <= 255))
											result += '\\x' + u.toString(16).pad(2);
										else
										if(u > 255)
											result += '\\u' + u.toString(16).pad(4);
										else
											result += c;
										break;
									}
								}
							}
							return result;
						}
					},
					'C':
					{
						enumerable:		true,
						writable:		false,
						configurable:	false,
						value:			function(text)
						{
							var result	= String.empty;

							text = String(text);

							for(var i = 0; i < text.length; ++i)
							{
								var c = text.charAt(i);

								switch(c)
								{
									case '\0':		result += '\\0';	break;
									case '\x07':	result += '\\a';	break;
									case '\b':		result += '\\b';	break;
									case '\f':		result += '\\f';	break;
									case '\n':		result += '\\n';	break;
									case '\r':		result += '\\r';	break;
									case '\t':		result += '\\t';	break;
									case '\v':		result += '\\v';	break;
									case '\\':		result += '\\\\';	break;
									case '\'':		result += '\\\'';	break;
									case '\"':		result += '\\\"';	break;
									default:
										var u = c.charCodeAt(0);

										if(u < 32 || (u > 126 && u <= 255))
											result += '\\x' + u.toString(16).pad(2);
										else
										if(u > 255)
											result += Escape.C(c.encodeUTF8());
										else
											result += c;
										break;
								}
							}
							return result;
						}
					},
					'HTML_BASIC':
					{
						enumerable:		true,
						writable:		false,
						configurable:	false,
						value:			0
					},
					'HTML_EXTENDED':
					{
						enumerable:		true,
						writable:		false,
						configurable:	false,
						value:			1
					},
					'HTML_LINE':
					{
						enumerable:		true,
						writable:		false,
						configurable:	false,
						value:			2
					},
					'HTML':
					{
						enumerable:		true,
						writable:		false,
						configurable:	false,
						value:			function(text, option)
						{
							if(Object.isNullOrUndefined(text))	return String.empty;

							var result = String.empty;
							var i;
							var c;
							var u;

							if(option & Escape.HTML_EXTENDED)
							{
								for(i = 0; i < text.length; ++i)
								{
									c = text.charAt(i);
									u = text.charCodeAt(i);
									switch(u)
									{
										case 0x0022:	result += '&quot;';		break;	//quot		'	U+0022 (34)		quotation mark (= APL quote)
										case 0x0026:	result += '&amp;';		break;	//amp		&	U+0026 (38)		ampersand
										case 0x0027:	result += '&apos;';		break;	//apos		'	U+0027 (39)		apostrophe (= apostrophe-quote); see below
										case 0x003C:	result += '&lt;';		break;	//lt		<	U+003C (60)		less-than sign
										case 0x003E:	result += '&gt;';		break;	//gt		>	U+003E (62)		greater-than sign
										case 0x00A0:	result += '&nbsp;';		break;	//nbsp			U+00A0 (160)	no-break space (= non-breaking space)[d]
										case 0x00A1:	result += '&iexcl;';	break;	//iexcl		¡	U+00A1 (161)	inverted exclamation mark
										case 0x00A2:	result += '&cent;';		break;	//cent		¢	U+00A2 (162)	cent sign
										case 0x00A3:	result += '&pound;';	break;	//pound		£	U+00A3 (163)	pound sign
										case 0x00A4:	result += '&curren;';	break;	//curren	¤	U+00A4 (164)	currency sign
										case 0x00A5:	result += '&yen;';		break;	//yen		¥	U+00A5 (165)	yen sign (= yuan sign)
										case 0x00A6:	result += '&brvbar;';	break;	//brvbar	¦	U+00A6 (166)	broken bar (= broken vertical bar)
										case 0x00A7:	result += '&sect;';		break;	//sect		§	U+00A7 (167)	section sign
										case 0x00A8:	result += '&uml;';		break;	//uml		¨	U+00A8 (168)	diaeresis (= spacing diaeresis); see Germanic umlaut
										case 0x00A9:	result += '&copy;';		break;	//copy		©	U+00A9 (169)	copyright symbol
										case 0x00AA:	result += '&ordf;';		break;	//ordf		ª	U+00AA (170)	feminine ordinal indicator
										case 0x00AB:	result += '&laquo;';	break;	//laquo		«	U+00AB (171)	left-pointing double angle quotation mark (= left pointing guillemet)
										case 0x00AC:	result += '&not;';		break;	//not		¬	U+00AC (172)	not sign
										case 0x00AD:	result += '&shy;';		break;	//shy			U+00AD (173)	soft hyphen (= discretionary hyphen)
										case 0x00AE:	result += '&reg;';		break;	//reg		®	U+00AE (174)	registered sign ( = registered trademark symbol)
										case 0x00AF:	result += '&macr;';		break;	//macr		¯	U+00AF (175)	macron (= spacing macron = overline = APL overbar)
										case 0x00B0:	result += '&deg;';		break;	//deg		°	U+00B0 (176)	degree symbol
										case 0x00B1:	result += '&plusmn;';	break;	//plusmn	±	U+00B1 (177)	plus-minus sign (= plus-or-minus sign)
										case 0x00B2:	result += '&sup2;';		break;	//sup2		²	U+00B2 (178)	superscript two (= superscript digit two = squared)
										case 0x00B3:	result += '&sup3;';		break;	//sup3		³	U+00B3 (179)	superscript three (= superscript digit three = cubed)
										case 0x00B4:	result += '&macr;';		break;	//acute		´	U+00B4 (180)	acute accent (= spacing acute)
										case 0x00B5:	result += '&micro;';	break;	//micro		µ	U+00B5 (181)	micro sign
										case 0x00B6:	result += '&para;';		break;	//para		¶	U+00B6 (182)	pilcrow sign ( = paragraph sign)
										case 0x00B7:	result += '&middot;';	break;	//middot	·	U+00B7 (183)	middle dot (= Georgian comma = Greek middle dot)
										case 0x00B8:	result += '&cedil;';	break;	//cedil		¸	U+00B8 (184)	cedilla (= spacing cedilla)
										case 0x00B9:	result += '&sup1;';		break;	//sup1		¹	U+00B9 (185)	superscript one (= superscript digit one)
										case 0x00BA:	result += '&ordm;';		break;	//ordm		º	U+00BA (186)	masculine ordinal indicator
										case 0x00BB:	result += '&raquo;';	break;	//raquo		»	U+00BB (187)	right-pointing double angle quotation mark (= right pointing guillemet)
										case 0x00BC:	result += '&frac14;';	break;	//frac14	¼	U+00BC (188)	vulgar fraction one quarter (= fraction one quarter)
										case 0x00BD:	result += '&frac12;';	break;	//frac12	½	U+00BD (189)	vulgar fraction one half (= fraction one half)
										case 0x00BE:	result += '&frac34;';	break;	//frac34	¾	U+00BE (190)	vulgar fraction three quarters (= fraction three quarters)
										case 0x00BF:	result += '&iquest;';	break;	//iquest	¿	U+00BF (191)	inverted question mark (= turned question mark)
										case 0x00C0:	result += '&Agrave;';	break;	//Agrave	À	U+00C0 (192)	Latin capital letter A with grave accent (= Latin capital letter A grave)
										case 0x00C1:	result += '&Aacute;';	break;	//Aacute	Á	U+00C1 (193)	Latin capital letter A with acute accent
										case 0x00C2:	result += '&Acirc;';	break;	//Acirc		Â	U+00C2 (194)	Latin capital letter A with circumflex
										case 0x00C3:	result += '&Atilde;';	break;	//Atilde	Ã	U+00C3 (195)	Latin capital letter A with tilde
										case 0x00C4:	result += '&Auml;';		break;	//Auml		Ä	U+00C4 (196)	Latin capital letter A with diaeresis
										case 0x00C5:	result += '&Aring;';	break;	//Aring		Å	U+00C5 (197)	Latin capital letter A with ring above (= Latin capital letter A ring)
										case 0x00C6:	result += '&AElig;';	break;	//AElig		Æ	U+00C6 (198)	Latin capital letter AE (= Latin capital ligature AE)
										case 0x00C7:	result += '&Ccedil;';	break;	//Ccedil	Ç	U+00C7 (199)	Latin capital letter C with cedilla
										case 0x00C8:	result += '&Egrave;';	break;	//Egrave	È	U+00C8 (200)	Latin capital letter E with grave accent
										case 0x00C9:	result += '&Eacute;';	break;	//Eacute	É	U+00C9 (201)	Latin capital letter E with acute accent
										case 0x00CA:	result += '&Ecirc;';	break;	//Ecirc		Ê	U+00CA (202)	Latin capital letter E with circumflex
										case 0x00CB:	result += '&Euml;';		break;	//Euml		Ë	U+00CB (203)	Latin capital letter E with diaeresis
										case 0x00CC:	result += '&Igrave;';	break;	//Igrave	Ì	U+00CC (204)	Latin capital letter I with grave accent
										case 0x00CD:	result += '&Iacute;';	break;	//Iacute	Í	U+00CD (205)	Latin capital letter I with acute accent
										case 0x00CE:	result += '&Icirc;';	break;	//Icirc		Î	U+00CE (206)	Latin capital letter I with circumflex
										case 0x00CF:	result += '&Iuml;';		break;	//Iuml		Ï	U+00CF (207)	Latin capital letter I with diaeresis
										case 0x00D0:	result += '&ETH;';		break;	//ETH		Ð	U+00D0 (208)	Latin capital letter Eth
										case 0x00D1:	result += '&Ntilde;';	break;	//Ntilde	Ñ	U+00D1 (209)	Latin capital letter N with tilde
										case 0x00D2:	result += '&Ograve;';	break;	//Ograve	Ò	U+00D2 (210)	Latin capital letter O with grave accent
										case 0x00D3:	result += '&Oacute;';	break;	//Oacute	Ó	U+00D3 (211)	Latin capital letter O with acute accent
										case 0x00D4:	result += '&Ocirc;';	break;	//Ocirc		Ô	U+00D4 (212)	Latin capital letter O with circumflex
										case 0x00D5:	result += '&Otilde;';	break;	//Otilde	Õ	U+00D5 (213)	Latin capital letter O with tilde
										case 0x00D6:	result += '&Ouml;';		break;	//Ouml		Ö	U+00D6 (214)	Latin capital letter O with diaeresis
										case 0x00D7:	result += '&times;';	break;	//times		×	U+00D7 (215)	multiplication sign
										case 0x00D8:	result += '&Oslash;';	break;	//Oslash	Ø	U+00D8 (216)	Latin capital letter O with stroke (= Latin capital letter O slash)
										case 0x00D9:	result += '&Ugrave;';	break;	//Ugrave	Ù	U+00D9 (217)	Latin capital letter U with grave accent
										case 0x00DA:	result += '&Uacute;';	break;	//Uacute	Ú	U+00DA (218)	Latin capital letter U with acute accent
										case 0x00DB:	result += '&Ucirc;';	break;	//Ucirc		Û	U+00DB (219)	Latin capital letter U with circumflex
										case 0x00DC:	result += '&Uuml;';		break;	//Uuml		Ü	U+00DC (220)	Latin capital letter U with diaeresis
										case 0x00DD:	result += '&Yacute;';	break;	//Yacute	Ý	U+00DD (221)	Latin capital letter Y with acute accent
										case 0x00DE:	result += '&THORN;';	break;	//THORN		Þ	U+00DE (222)	Latin capital letter THORN
										case 0x00DF:	result += '&szlig;';	break;	//szlig		ß	U+00DF (223)	Latin small letter sharp s (= ess-zed); see German Eszett
										case 0x00E0:	result += '&agrave;';	break;	//agrave	à	U+00E0 (224)	Latin small letter a with grave accent
										case 0x00E1:	result += '&aacute;';	break;	//aacute	á	U+00E1 (225)	Latin small letter a with acute accent
										case 0x00E2:	result += '&acirc;';	break;	//acirc		â	U+00E2 (226)	Latin small letter a with circumflex
										case 0x00E3:	result += '&atilde;';	break;	//atilde	ã	U+00E3 (227)	Latin small letter a with tilde
										case 0x00E4:	result += '&auml;';		break;	//auml		ä	U+00E4 (228)	Latin small letter a with diaeresis
										case 0x00E5:	result += '&aring;';	break;	//aring		å	U+00E5 (229)	Latin small letter a with ring above
										case 0x00E6:	result += '&aelig;';	break;	//aelig		æ	U+00E6 (230)	Latin small letter ae (= Latin small ligature ae)
										case 0x00E7:	result += '&ccedil;';	break;	//ccedil	ç	U+00E7 (231)	Latin small letter c with cedilla
										case 0x00E8:	result += '&egrave;';	break;	//egrave	è	U+00E8 (232)	Latin small letter e with grave accent
										case 0x00E9:	result += '&eacute;';	break;	//eacute	é	U+00E9 (233)	Latin small letter e with acute accent
										case 0x00EA:	result += '&ecirc;';	break;	//ecirc		ê	U+00EA (234)	Latin small letter e with circumflex
										case 0x00EB:	result += '&euml;';		break;	//euml		ë	U+00EB (235)	Latin small letter e with diaeresis
										case 0x00EC:	result += '&igrave;';	break;	//igrave	ì	U+00EC (236)	Latin small letter i with grave accent
										case 0x00ED:	result += '&iacute;';	break;	//iacute	í	U+00ED (237)	Latin small letter i with acute accent
										case 0x00EE:	result += '&icirc;';	break;	//icirc		î	U+00EE (238)	Latin small letter i with circumflex
										case 0x00EF:	result += '&iuml;';		break;	//iuml		ï	U+00EF (239)	Latin small letter i with diaeresis
										case 0x00F0:	result += '&eth;';		break;	//eth		ð	U+00F0 (240)	Latin small letter eth
										case 0x00F1:	result += '&ntilde;';	break;	//ntilde	ñ	U+00F1 (241)	Latin small letter n with tilde
										case 0x00F2:	result += '&ograve;';	break;	//ograve	ò	U+00F2 (242)	Latin small letter o with grave accent
										case 0x00F3:	result += '&oacute;';	break;	//oacute	ó	U+00F3 (243)	Latin small letter o with acute accent
										case 0x00F4:	result += '&ocirc;';	break;	//ocirc		ô	U+00F4 (244)	Latin small letter o with circumflex
										case 0x00F5:	result += '&otilde;';	break;	//otilde	õ	U+00F5 (245)	Latin small letter o with tilde
										case 0x00F6:	result += '&ouml;';		break;	//ouml		ö	U+00F6 (246)	Latin small letter o with diaeresis
										case 0x00F7:	result += '&divide;';	break;	//divide	÷	U+00F7 (247)	division sign (= obelus)
										case 0x00F8:	result += '&oslash;';	break;	//oslash	ø	U+00F8 (248)	Latin small letter o with stroke (= Latin small letter o slash)
										case 0x00F9:	result += '&ugrave;';	break;	//ugrave	ù	U+00F9 (249)	Latin small letter u with grave accent
										case 0x00FA:	result += '&uacute;';	break;	//uacute	ú	U+00FA (250)	Latin small letter u with acute accent
										case 0x00FB:	result += '&ucirc;';	break;	//ucirc		û	U+00FB (251)	Latin small letter u with circumflex
										case 0x00FC:	result += '&uuml;';		break;	//uuml		ü	U+00FC (252)	Latin small letter u with diaeresis
										case 0x00FD:	result += '&yacute;';	break;	//yacute	ý	U+00FD (253)	Latin small letter y with acute accent
										case 0x00FE:	result += '&thorn;';	break;	//thorn		þ	U+00FE (254)	Latin small letter thorn
										case 0x00FF:	result += '&yuml;';		break;	//yuml		ÿ	U+00FF (255)	Latin small letter y with diaeresis
										case 0x0153:	result += '&oelig;';	break;	//oelig		œ	U+0153 (339)	Latin small ligature oe[e]
										case 0x0160:	result += '&Scaron;';	break;	//Scaron	Š	U+0160 (352)	Latin capital letter s with caron
										case 0x0161:	result += '&scaron;';	break;	//scaron	š	U+0161 (353)	Latin small letter s with caron
										case 0x0178:	result += '&Yuml;';		break;	//Yuml		Ÿ	U+0178 (376)	Latin capital letter y with diaeresis
										case 0x0192:	result += '&fnof;';		break;	//fnof		ƒ	U+0192 (402)	Latin small letter f with hook (= function = florin)
										case 0x02C6:	result += '&circ;';		break;	//circ		ˆ	U+02C6 (710)	modifier letter circumflex accent
										case 0x02DC:	result += '&tilde;';	break;	//tilde		˜	U+02DC (732)	small tilde
										case 0x0391:	result += '&Alpha;';	break;	//Alpha		?	U+0391 (913)	Greek capital letter Alpha
										case 0x0392:	result += '&Beta;';		break;	//Beta		?	U+0392 (914)	Greek capital letter Beta
										case 0x0393:	result += '&Gamma;';	break;	//Gamma		G	U+0393 (915)	Greek capital letter Gamma
										case 0x0394:	result += '&Delta;';	break;	//Delta		?	U+0394 (916)	Greek capital letter Delta
										case 0x0395:	result += '&Epsilon;';	break;	//Epsilon	?	U+0395 (917)	Greek capital letter Epsilon
										case 0x0396:	result += '&Zeta;';		break;	//Zeta		?	U+0396 (918)	Greek capital letter Zeta
										case 0x0397:	result += '&Eta;';		break;	//Eta		?	U+0397 (919)	Greek capital letter Eta
										case 0x0398:	result += '&Theta;';	break;	//Theta		T	U+0398 (920)	Greek capital letter Theta
										case 0x0399:	result += '&Iota;';		break;	//Iota		?	U+0399 (921)	Greek capital letter Iota
										case 0x039A:	result += '&Kappa;';	break;	//Kappa		?	U+039A (922)	Greek capital letter Kappa
										case 0x039B:	result += '&Lambda;';	break;	//Lambda	?	U+039B (923)	Greek capital letter Lambda
										case 0x039C:	result += '&Mu;';		break;	//Mu		?	U+039C (924)	Greek capital letter Mu
										case 0x039D:	result += '&Nu;';		break;	//Nu		?	U+039D (925)	Greek capital letter Nu
										case 0x039E:	result += '&Xi;';		break;	//Xi		?	U+039E (926)	Greek capital letter Xi
										case 0x039F:	result += '&Omicron;';	break;	//Omicron	?	U+039F (927)	Greek capital letter Omicron
										case 0x03A0:	result += '&Pi;';		break;	//Pi		?	U+03A0 (928)	Greek capital letter Pi
										case 0x03A1:	result += '&Rho;';		break;	//Rho		?	U+03A1 (929)	Greek capital letter Rho
										case 0x03A3:	result += '&Sigma;';	break;	//Sigma		S	U+03A3 (931)	Greek capital letter Sigma
										case 0x03A4:	result += '&Tau;';		break;	//Tau		?	U+03A4 (932)	Greek capital letter Tau
										case 0x03A5:	result += '&Upsilon;';	break;	//Upsilon	?	U+03A5 (933)	Greek capital letter Upsilon
										case 0x03A6:	result += '&Phi;';		break;	//Phi		F	U+03A6 (934)	Greek capital letter Phi
										case 0x03A7:	result += '&Chi;';		break;	//Chi		?	U+03A7 (935)	Greek capital letter Chi
										case 0x03A8:	result += '&Psi;';		break;	//Psi		?	U+03A8 (936)	Greek capital letter Psi
										case 0x03A9:	result += '&Omega;';	break;	//Omega		O	U+03A9 (937)	Greek capital letter Omega
										case 0x03B1:	result += '&alpha;';	break;	//alpha		a	U+03B1 (945)	Greek small letter alpha
										case 0x03B2:	result += '&beta;';		break;	//beta		ß	U+03B2 (946)	Greek small letter beta
										case 0x03B3:	result += '&gamma;';	break;	//gamma		?	U+03B3 (947)	Greek small letter gamma
										case 0x03B4:	result += '&delta;';	break;	//delta		d	U+03B4 (948)	Greek small letter delta
										case 0x03B5:	result += '&epsilon;';	break;	//epsilon	e	U+03B5 (949)	Greek small letter epsilon
										case 0x03B6:	result += '&zeta;';		break;	//zeta		?	U+03B6 (950)	Greek small letter zeta
										case 0x03B7:	result += '&eta;';		break;	//eta		?	U+03B7 (951)	Greek small letter eta
										case 0x03B8:	result += '&theta;';	break;	//theta		?	U+03B8 (952)	Greek small letter theta
										case 0x03B9:	result += '&iota;';		break;	//iota		?	U+03B9 (953)	Greek small letter iota
										case 0x03BA:	result += '&kappa;';	break;	//kappa		?	U+03BA (954)	Greek small letter kappa
										case 0x03BB:	result += '&lambda;';	break;	//lambda	?	U+03BB (955)	Greek small letter lambda
										case 0x03BC:	result += '&mu;';		break;	//mu		µ	U+03BC (956)	Greek small letter mu
										case 0x03BD:	result += '&nu;';		break;	//nu		?	U+03BD (957)	Greek small letter nu
										case 0x03BE:	result += '&xi;';		break;	//xi		?	U+03BE (958)	Greek small letter xi
										case 0x03BF:	result += '&omicron;';	break;	//omicron	?	U+03BF (959)	Greek small letter omicron
										case 0x03C0:	result += '&pi;';		break;	//pi		p	U+03C0 (960)	Greek small letter pi
										case 0x03C1:	result += '&rho;';		break;	//rho		?	U+03C1 (961)	Greek small letter rho
										case 0x03C2:	result += '&sigmaf;';	break;	//sigmaf	?	U+03C2 (962)	Greek small letter final sigma
										case 0x03C3:	result += '&sigma;';	break;	//sigma		s	U+03C3 (963)	Greek small letter sigma
										case 0x03C4:	result += '&tau;';		break;	//tau		t	U+03C4 (964)	Greek small letter tau
										case 0x03C5:	result += '&upsilon;';	break;	//upsilon	?	U+03C5 (965)	Greek small letter upsilon
										case 0x03C6:	result += '&phi;';		break;	//phi		f	U+03C6 (966)	Greek small letter phi
										case 0x03C7:	result += '&chi;';		break;	//chi		?	U+03C7 (967)	Greek small letter chi
										case 0x03C8:	result += '&psi;';		break;	//psi		?	U+03C8 (968)	Greek small letter psi
										case 0x03C9:	result += '&omega;';	break;	//omega		?	U+03C9 (969)	Greek small letter omega
										case 0x03D1:	result += '&thetasym';	break;	//thetasym	?	U+03D1 (977)	Greek theta symbol
										case 0x03D2:	result += '&upsih;';	break;	//upsih		?	U+03D2 (978)	Greek Upsilon with hook symbol
										case 0x03D6:	result += '&piv;';		break;	//piv		?	U+03D6 (982)	Greek pi symbol
										case 0x2002:	result += '&ensp;';		break;	//ensp			U+2002 (8194)	en space[d]
										case 0x2003:	result += '&emsp;';		break;	//emsp			U+2003 (8195)	em space[d]
										case 0x2009:	result += '&thinsp;';	break;	//thinsp		U+2009 (8201)	thin space[d]
										case 0x200C:	result += '&zwnj;';		break;	//zwnj		?	U+200C (8204)	zero-width non-joiner
										case 0x200D:	result += '&zej;';		break;	//zwj		?	U+200D (8205)	zero-width joiner
										case 0x200E:	result += '&lrm;';		break;	//lrm		??	U+200E (8206)	left-to-right mark
										case 0x200F:	result += '&rlm;';		break;	//rlm		???	U+200F (8207)	right-to-left mark
										case 0x2013:	result += '&ndash;';	break;	//ndash		–	U+2013 (8211)	en dash
										case 0x2014:	result += '&mdash;';	break;	//mdash		—	U+2014 (8212)	em dash
										case 0x2018:	result += '&lsquo;';	break;	//lsquo		‘	U+2018 (8216)	left single quotation mark
										case 0x2019:	result += '&rsquo;';	break;	//rsquo		’	U+2019 (8217)	right single quotation mark
										case 0x201A:	result += '&sbquo;';	break;	//sbquo		‚	U+201A (8218)	single low-9 quotation mark
										case 0x201C:	result += '&ldquo;';	break;	//ldquo		“	U+201C (8220)	left double quotation mark
										case 0x201D:	result += '&rdquo;';	break;	//rdquo		”	U+201D (8221)	right double quotation mark
										case 0x201E:	result += '&bdquo;';	break;	//bdquo		„	U+201E (8222)	double low-9 quotation mark
										case 0x2020:	result += '&dagger;';	break;	//dagger	†	U+2020 (8224)	dagger, obelisk
										case 0x2021:	result += '&Dagger;';	break;	//Dagger	‡	U+2021 (8225)	double dagger, double obelisk
										case 0x2022:	result += '&bull;';		break;	//bull		•	U+2022 (8226)	bullet (= black small circle)[f]
										case 0x2026:	result += '&hellip;';	break;	//hellip	…	U+2026 (8230)	horizontal ellipsis (= three dot leader)
										case 0x2030:	result += '&permil;';	break;	//permil	‰	U+2030 (8240)	oer mille sign
										case 0x2032:	result += '&prime;';	break;	//prime		'	U+2032 (8242)	prime (= minutes = feet)
										case 0x2033:	result += '&Prime;';	break;	//Prime		?	U+2033 (8243)	double prime (= seconds = inches)
										case 0x2039:	result += '&lsaquo;';	break;	//lsaquo	‹	U+2039 (8249)	single left-pointing angle quotation mark[g]
										case 0x203A:	result += '&rsaquo;';	break;	//rsaquo	›	U+203A (8250)	single right-pointing angle quotation mark[g]
										case 0x203E:	result += '&oline;';	break;	//oline		????	U+203E (8254)	overline (= spacing overscore)
										case 0x2044:	result += '&frasl;';	break;	//frasl		/	U+2044 (8260)	fraction slash (= solidus)
										case 0x20AC:	result += '&euro;';		break;	//euro		€	U+20AC (8364)	euro sign
										case 0x2111:	result += '&image;';	break;	//image		I	U+2111 (8465)	black-letter capital I (= imaginary part)
										case 0x2118:	result += '&weierp;';	break;	//weierp	P	U+2118 (8472)	script capital P (= power set = Weierstrass p)
										case 0x211C:	result += 'real;';		break;	//real		R	U+211C (8476)	black-letter capital R (= real part symbol)
										case 0x2122:	result += '&trade;';	break;	//trade		™	U+2122 (8482)	trademark symbol
										case 0x2135:	result += '&alefsym;';	break;	//alefsym	?	U+2135 (8501)	alef symbol (= first transfinite cardinal)[h]
										case 0x2190:	result += '&larr;';		break;	//larr		?	U+2190 (8592)	leftwards arrow
										case 0x2191:	result += '&uarr;';		break;	//uarr		?	U+2191 (8593)	upwards arrow
										case 0x2192:	result += '&rarr;';		break;	//rarr		?	U+2192 (8594)	tightwards arrow
										case 0x2193:	result += '&darr;';		break;	//darr		?	U+2193 (8595)	downwards arrow
										case 0x2194:	result += '&harr;';		break;	//harr		?	U+2194 (8596)	left right arrow
										case 0x21B5:	result += '&crarr;';	break;	//crarr		?	U+21B5 (8629)	downwards arrow with corner leftwards (= carriage return)
										case 0x21D0:	result += '&lArr;';		break;	//lArr		?	U+21D0 (8656)	leftwards double arrow[i]
										case 0x21D1:	result += '&uArr;';		break;	//uArr		?	U+21D1 (8657)	upwards double arrow
										case 0x21D2:	result += '&rArr;';		break;	//rArr		?	U+21D2 (8658)	rightwards double arrow[j]
										case 0x21D3:	result += '&dArr;';		break;	//dArr		?	U+21D3 (8659)	downwards double arrow
										case 0x21D4:	result += '&hArr;';		break;	//hArr		?	U+21D4 (8660)	left right double arrow
										case 0x2200:	result += '&forall;';	break;	//forall	?	U+2200 (8704)	for all
										case 0x2202:	result += '&part;';		break;	//part		?	U+2202 (8706)	partial differential
										case 0x2203:	result += '&exist;';	break;	//exist		?	U+2203 (8707)	there exists
										case 0x2205:	result += '&empty;';	break;	//empty		Ø	U+2205 (8709)	empty set (= null set = diameter)
										case 0x2207:	result += '&nabla;';	break;	//nabla		?	U+2207 (8711)	nabla (= backward difference)
										case 0x2208:	result += '&isin;';		break;	//isin		?	U+2208 (8712)	element of
										case 0x2209:	result += '&notin;';	break;	//notin		?	U+2209 (8713)	not an element of
										case 0x220B:	result += '&ni;';		break;	//ni		?	U+220B (8715)	contains as member
										case 0x220F:	result += '&prod;';		break;	//prod		?	U+220F (8719)	n-ary product (= product sign)[k]
										case 0x2211:	result += '&sum;';		break;	//sum		?	U+2211 (8721)	n-ary summation[l]
										case 0x2212:	result += '&minus;';	break;	//minus		-	U+2212 (8722)	minus sign
										case 0x2217:	result += '&lowast;';	break;	//lowast	*	U+2217 (8727)	asterisk operator
										case 0x221A:	result += '&radic;';	break;	//radic		v	U+221A (8730)	square root (= radical sign)
										case 0x221D:	result += '&prop;';		break;	//prop		?	U+221D (8733)	proportional to
										case 0x221E:	result += '&infin;';	break;	//infin		8	U+221E (8734)	infinity
										case 0x2220:	result += '&ang;';		break;	//ang		?	U+2220 (8736)	angle
										case 0x2227:	result += '&and;';		break;	//and		?	U+2227 (8743)	logical and (= wedge)
										case 0x2228:	result += '&or;';		break;	//or		?	U+2228 (8744)	logical or (= vee)
										case 0x2229:	result += '&cap;';		break;	//cap		n	U+2229 (8745)	intersection (= cap)
										case 0x222A:	result += '&cup;';		break;	//cup		?	U+222A (8746)	union (= cup)
										case 0x222B:	result += '&int;';		break;	//int		?	U+222B (8747)	integral
										case 0x2234:	result += '&there4;';	break;	//there4	?	U+2234 (8756)	therefore sign
										case 0x223C:	result += '&sim;';		break;	//sim		~	U+223C (8764)	tilde operator (= varies with = similar to)[m]
										case 0x2245:	result += '&cong;';		break;	//cong		?	U+2245 (8773)	congruent to
										case 0x2248:	result += '&asymp;';	break;	//asymp		˜	U+2248 (8776)	almost equal to (= asymptotic to)
										case 0x2260:	result += '&ne;';		break;	//ne		?	U+2260 (8800)	not equal to
										case 0x2261:	result += '&equiv;';	break;	//equiv		=	U+2261 (8801)	identical to; sometimes used for 'equivalent to'
										case 0x2264:	result += '&le;';		break;	//le		=	U+2264 (8804)	less-than or equal to
										case 0x2265:	result += '&ge;';		break;	//ge		=	U+2265 (8805)	greater-than or equal to
										case 0x2282:	result += '&sub;';		break;	//sub		?	U+2282 (8834)	subset of
										case 0x2283:	result += '&sup;';		break;	//sup		?	U+2283 (8835)	superset of[n]
										case 0x2284:	result += '&nsub;';		break;	//nsub		?	U+2284 (8836)	not a subset of
										case 0x2286:	result += '&sube;';		break;	//sube		?	U+2286 (8838)	subset of or equal to
										case 0x2287:	result += '&supe;';		break;	//supe		?	U+2287 (8839)	superset of or equal to
										case 0x2295:	result += '&oplus;';	break;	//oplus		?	U+2295 (8853)	circled plus (= direct sum)
										case 0x2297:	result += '&otimes;';	break;	//otimes	?	U+2297 (8855)	circled times (= vector product)
										case 0x22A5:	result += '&perp;';		break;	//perp		?	U+22A5 (8869)	up tack (= orthogonal to = perpendicular)[o]
										case 0x22C5:	result += '&sdot;';		break;	//sdot		·	U+22C5 (8901)	dot operator[p]
										case 0x2308:	result += '&lceil;';	break;	//lceil		?	U+2308 (8968)	left ceiling (= APL upstile)
										case 0x2309:	result += '&rceil;';	break;	//rceil		?	U+2309 (8969)	right ceiling
										case 0x230A:	result += '&lfloor;';	break;	//lfloor	?	U+230A (8970)	left floor (= APL downstile)
										case 0x230B:	result += '&rfloor;';	break;	//rfloor	?	U+230B (8971)	right floor
										case 0x2329:	result += '&lang;';		break;	//lang		<	U+2329 (9001)	left-pointing angle bracket (= bra)[q]
										case 0x232A:	result += '&rang;';		break;	//rang		>	U+232A (9002)	right-pointing angle bracket (= ket)[r]
										case 0x25CA:	result += '&loz;';		break;	//loz		?	U+25CA (9674)	lozenge
										case 0x2660:	result += '&spades;';	break;	//spades	?	U+2660 (9824)	black spade suit[f]
										case 0x2663:	result += '&clubs;';	break;	//clubs		?	U+2663 (9827)	black club suit (= shamrock)[f]
										case 0x2665:	result += '&hearts;';	break;	//hearts	?	U+2665 (9829)	black heart suit (= valentine)[f]
										case 0x2666:	result += '&diams;';	break;	//diams		?	U+2666 (9830)	black diamond suit[f]
										default:
										{
											if(u === 0x000A && (option & Escape.HTML_LINE))
												result += '<br/>';
											else
											if(u < 0x0020 || u > 0x007E)
												result += '&#' + u.toString() + ';';
											else
												result += c;
											break;
										}
									}
								}
							}
							else
							{
								for(i = 0; i < text.length; ++i)
								{
									c = text.charAt(i);
									u = text.charCodeAt(i);
									switch(c)
									{
										case '\"':	result += '&quot;';	break;	//quot		'	U+0022 (34)	HTML 2.0	HTMLspecial	ISOnum	quotation mark (= APL quote)
										case '&':	result += '&amp;';	break;	//amp		&	U+0026 (38)	HTML 2.0	HTMLspecial	ISOnum	ampersand
										case '\'':	result += '&apos;';	break;	//apos		'	U+0027 (39)	XHTML 1.0	HTMLspecial	ISOnum	apostrophe (= apostrophe-quote); see below
										case '<':	result += '&lt;';	break;	//lt		<	U+003C (60)	HTML 2.0	HTMLspecial	ISOnum	less-than sign
										case '>':	result += '&gt;';	break;	//gt		>	U+003E (62)	HTML 2.0	HTMLspecial	ISOnum	greater-than sign
										default:
										{
											if(u === 0x000A && (option & Escape.HTML_LINE))
												result += '<br/>';
											else
											if(u < 0x0020 || u > 0x007E)
												result += '&#' + u.toString() + ';';
											else
												result += c;
											break;
										}
									}
								}
							}
							return result;
						}
					}
				}
			);
		}

		/***************************************************************************************************************************************************************************
		*                                                                                                                                                                          *
		*  RRRRRRRR    EEEEEEEEEE    GGGGGG    EEEEEEEEEE  XX      XX  PPPPPPPP                                                                                                    *
		*  RR      RR  EE          GG      GG  EE          XX      XX  PP      PP                                                                                                  *
		*  RR      RR  EE          GG          EE            XX  XX    PP      PP                                                                                                  *
		*  RRRRRRRR    EEEEEE      GG    GG    EEEEEE          XX      PPPPPPPP                                                                                                    *
		*  RR  RR      EE          GG      GG  EE            XX  XX    PP                                                                                                          *
		*  RR    RR    EE          GG      GG  EE          XX      XX  PP                                                                                                          *
		*  RR      RR  EEEEEEEEE     GGGGGG    EEEEEEEEEE  XX      XX  PP                                                                                                          *
		*                                                                                                                                                                          *
		***************************************************************************************************************************************************************************/

		if(!('nbsp' in RegExp))
		{
			Object.defineProperty
			(	RegExp,
				'nbsp',
				{
					enumerable:		false,
					configurable:	false,
					writable:		false,
					value:			/\u00A0/g
				}
			);
		}

		if(!('zwsp' in RegExp))
		{
			Object.defineProperty
			(	RegExp,
				'zwsp',
				{
					enumerable:		false,
					configurable:	false,
					writable:		false,
					value:			/\u200B/g
				}
			);
		}

		/***************************************************************************************************************************************************************************
		*               ll           fff       ll    ll                                                                                                                            *
		*  pppp   ooo    l   y   y  f     i     l     l                                                                                                                            *
		*  p   p o   o   l    y y   fff         l     l                                                                                                                            *
		*  pppp  o   o   l     y    f     i     l     l                                                                                                                            *
		*  p      ooo  lllll  y     f     i   lllll lllll                                                                                                                          *
		*  p                 y                                                                                                                                                     *
		***************************************************************************************************************************************************************************/

		if(!('flags' in RegExp.prototype))
		{
			Object.defineProperty
			(	RegExp.prototype,
				'flags',
				{
					enumerable:		false,
					configurable:	false,
					get:			function()
					{
						return this.toString().match(/[gimuy]*$/)[0];
					}
				}
			);
		}

		//RegExp.sticky	NOT SUPPORTEDd
		//RegExp.unicode	NOT SUPPORTED

		/***************************************************************************************************************************************************************************
		*                                                                                                                                                                          *
		*  DDDDDDDD        AA      TTTTTTTTTT  EEEEEEEEEE                                                                                                                          *
		*  DD      DD    AA  AA        TT      EE                                                                                                                                  *
		*  DD      DD  AA      AA      TT      EE                                                                                                                                  *
		*  DD      DD  AAAAAAAAAA      TT      EEEEEE                                                                                                                              *
		*  DD      DD  AA      AA      TT      EE                                                                                                                                  *
		*  DD      DD  AA      AA      TT      EE                                                                                                                                  *
		*  DDDDDDDD    AA      AA      TT      EEEEEEEEEE                                                                                                                          *
		*                                                                                                                                                                          *
		***************************************************************************************************************************************************************************/
		if(!('UTCDate' in Global))
		{
			Object.defineProperty
			(	Global,
				'UTCDate',
				{
					enumerable:		true,
					configurable:	false,
					writable:		false,
					value:			function(y, m, d, H, M, S, MS)
					{
						var date = new Date(y, m, d, H, M, S, MS);

						return new Date(date.getTime() - date.getTimezoneOffset() * 60 * 1000);
					}
				}
			);
		}

		if(!('isDate' in Date))
		{
			Object.defineProperty
			(	Date,
				'isDate',
				{
					enumerable:		true,
					configurable:	false,
					writable:		false,
					value:			function(date) { return typeof date === 'object' && Object.prototype.toString.call(date) === '[object Date]'; }
				}
			);
		}

		if(!('fromString' in Date))
		{
			Object.defineProperty
			(	Date,
				'fromString',
				{
					enumerable:		true,
					configurable:	false,
					writable:		false,
					value:
					(	function()
						{
							var pre				= "^\\s*";
							var post			= "\\s*$";
							var sep				= "(?:\\s+|\\s*[/.-]\\s*)";
							var m				= "([1-9]|[0][1-9]|[1][012])";
							var month			= "(jan|january|feb|february|mar|march|apr|april|may|jun|june|jul|july|aug|august|sep|sept|september|oct|october|nov|november|dec|december)";
							var d				= "([1-9]|[0][1-9]|[12][0-9]|[3][01])";
							var y				= "(\\d{4})";
							var time			= "(?:(?:\\s+|\\s*t\\s*)(?:(\\d{1,2}):(\\d{2})(?:[:](\\d{1,2})(?:[.,](\\d+))?)?(?:\\s*(a|p)(?:m)?)?)?)?";
							var zone			= "(?:\\s*(?:(Z)|(?:gmt)?(?:([+-]\\d{1,2})(?:[:](\\d{2}))?)))?";
							var mdyNumeric		= new RegExp(pre + m + sep + d + sep + y + time + zone + post);
							var ymdNumeric		= new RegExp(pre + y + sep + m + sep + d + time + zone + post);
							var mdyString		= new RegExp(pre + month + sep + d + sep + y + time + zone + post);
							var dmyString		= new RegExp(pre + d + sep + month + sep + y + time + zone + post);
							var ymdString		= new RegExp(pre + y + sep + month + sep + d + time + zone + post);
							var ydmString		= new RegExp(pre + y + sep + d + sep + month + time + zone + post);
							var mNumeric		= new RegExp(pre + m + post);
							var mString			= new RegExp(pre + month + post);
							var myNumeric		= new RegExp(pre + m + sep + y + post);
							var ymNumeric		= new RegExp(pre + y + sep + m + post);
							var myString		= new RegExp(pre + month + sep + y + post);
							var ymString		= new RegExp(pre + y + sep + month + post);
							var yNumeric		= new RegExp(pre + y + post);
							var mdString		= new RegExp(pre + month + sep + d + post);
							var dmString		= new RegExp(pre + d + sep + month + post);

							var month2num		=
							{
								jan:		0,	january:	0,
								feb:		1,	february:	1,
								mar:		2,	march:		2,
								apr:		3,	april:		3,
								may:		4,
								jun:		5,	june:		5,
								jul:		6,	july:		6,
								aug:		7,	august:		7,
								sep:		8,	sept:		8,	september:	8,
								oct:		9,	october:	9,
								nov:		10,	november:	10,
								dec:		11,	december:	11
							};

							var dow2num		=
							{
								sunday:		0, su:	0,	sun: 0,
								monday:		1, mo:	1,	mon: 1,
								tuesday:	2, tu:	2,	tue: 2,	tues: 2,
								wednesday:	3, we:	3,	wed: 3,
								thursday:	4, th:	4,	thu: 4, thur: 4, thurs: 4,
								friday:		5, fr:	5,	fri: 5,
								saturday:	6, sa:	6,	sat: 6
							};

					return	function(text)
							{
								if(Date.isDate(text))
									return text;
								else
								{
									var	d	= new Date();
									var gmt	= d.getTimezoneOffset();
									var dY	= 0;
									var dM	= 0;
									var dD	= 0;
									var tH	= 0;
									var tM	= 0;
									var tS	= 0;
									var tF	= 0;
									var xH	=-gmt / 60;
									var xM	= Math.abs(gmt % 60);
									var zH	= xH;
									var zM	= xM;

									if(!String.isString(text))	text = text.toString();

									text = text.toLowerCase();

									var match;
									if((match = mdyNumeric.exec(text)) !== null)
									{
										dM	= Number.parseInt(match[1]) - 1;
										dD	= Number.parseInt(match[2]);
										dY	= Number.parseInt(match[3]);
									}
									else
									if((match = ymdNumeric.exec(text)) !== null)
									{
										dM	= Number.parseInt(match[2]) - 1;
										dD	= Number.parseInt(match[3]);
										dY	= Number.parseInt(match[1]);
									}
									else
									if((match = mdyString.exec(text)) !== null)
									{
										dM	= month2num[match[1]];
										dD	= Number.parseInt(match[2]);
										dY	= Number.parseInt(match[3]);
									}
									else
									if((match = dmyString.exec(text)) !== null)
									{
										dM	= month2num[match[2]];
										dD	= Number.parseInt(match[1]);
										dY	= Number.parseInt(match[3]);
									}
									else
									if((match = ymdString.exec(text)) !== null)
									{
										dM	= month2num[match[2]];
										dD	= Number.parseInt(match[3]);
										dY	= Number.parseInt(match[1]);
									}
									else
									if((match = ydmString.exec(text)) !== null)
									{
										dM	= month2num[match[3]];
										dD	= Number.parseInt(match[2]);
										dY	= Number.parseInt(match[1]);
									}

									if(match === null)
									{
										if((match = mNumeric.exec(text)) !== null)
										{
											dM	= Number.parseInt(match[1]) - 1;
											dY	= 1000;
											dD	= 1;
										}
										else
										if((match = mString.exec(text)) !== null)
										{
											dM	= month2num[match[1]];
											dY	= 1000;
											dD	= 1;
										}
										else
										if((match = myNumeric.exec(text)) !== null)
										{
											dM	= Number.parseInt(match[1]) - 1;
											dY	= Number.parseInt(match[2]);
											dD	= 1;
										}
										else
										if((match = ymNumeric.exec(text)) !== null)
										{
											dM	= Number.parseInt(match[2]) - 1;
											dY	= Number.parseInt(match[1]);
											dD	= 1;
										}
										else
										if((match = myString.exec(text)) !== null)
										{
											dM	= month2num[match[1]];
											dY	= Number.parseInt(match[2]);
											dD	= 1;
										}
										else
										if((match = ymString.exec(text)) !== null)
										{
											dM	= month2num[match[2]];
											dY	= Number.parseInt(match[1]);
											dD	= 1;
										}
										else
										if((match = yNumeric.exec(text)) !== null)
										{
											dM	= 0;
											dY	= Number.parseInt(match[1]);
											dD	= 1;
										}
										else
										{
											//We have tried everything, so default to the built-in date parsing
											return new Date(Date.parse(text));
										}
									}
									else
									{
										tH	= Object.isNullUndefinedOrWhitespace(match[4]) ? 0 : Number.parseInt(match[4]);
										tM	= Object.isNullUndefinedOrWhitespace(match[5]) ? 0 : Number.parseInt(match[5]);
										tS	= Object.isNullUndefinedOrWhitespace(match[6]) ? 0 : Number.parseInt(match[6]);
										tF	= Object.isNullUndefinedOrWhitespace(match[7]) ? 0 : Number.parseFloat("0." + match[7]) * 1000;

										if(match[8] === 'p' && tH !== 12)
											tH += 12;
										else
										if(match[8] === 'a' && tH === 12)
											tH -= 12;

										if(match[9] !== 'z')
										{
											zH = Object.isNullUndefinedOrWhitespace(match[10]) ? xH: Number.parseInt(match[10]);
											zM = Object.isNullUndefinedOrWhitespace(match[11]) ? xM : Number.parseInt(match[11]);
										}
									}

									d.setFullYear(dY);
									d.setMonth(dM);
									d.setDate(dD);
									d.setHours(tH);
									d.setMinutes(tM);
									d.setSeconds(tS);
									d.setMilliseconds(tF);

									if
									(	d.getFullYear()	!== dY
									||	d.getMonth()	!== dM
									||	d.getDate()		!== dD
									||	d.getHours()	!== tH
									||	d.getMinutes()	!== tM
									||	d.getSeconds()	!== tS
									||	d.getMilliseconds() !== tF
									)
										return new Date(NaN);
									else
									{
										d.setMinutes
										(	d.getMinutes()
										-	(xH < 0 ? (xH * 60 - xM) : (xH * 60 + xM))
										+	(zH < 0 ? (zH * 60 - zM) : (zH * 60 + zM))
										);	//Adjust the time zone
										return d;
									}
								}
							}
						}
					)()
				}
			);
		}

		if(!('isValid' in Date.prototype))
		{
			Object.defineProperty
			(	Date.prototype,
				'isValid',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function() { return !Number.isNaN(this.valueOf()); }
				}
			);
		}

		if(!('format' in Date.prototype))
		{
			Object.defineProperty
			(	Date.prototype,
				'format',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:
					(	function()
						{
							var	token			= /[hHmsl]{1,2}|YYYY|YY|[MD]{1,4}|WWW|W|AM|PM|TZ|"[^"]*"|'[^']*'/g;
							var masks			=
							{
								'default':			'YYYY-MM-DD hh:mm:ss.lll TZ',
								'rfc1123':			'W, DD MMM YYYY hh:mm:ss TZ',
								'rfc850':			'WWW, DD-MMM-YY hh:mm:ss TZ',
								'asctime':			'W MMM DD hh:mm:ss',

								'shortDate':		'M/D/YY',
								'mediumDate':		'MMM D, YYYY',
								'longDate':			'MMMM D, YYYY',
								'fullDate':			'WWW, MMMM D, YYYY',
								'shortTime':		'H:mm AM',
								'shortDateTime':	'M/D/YY H:mm AM',
								'mediumTime':		'H:mm:ss AM',
								'mediumDateTime':	'MMM D, YYYY H:mm:ss AM',
								'longTime':			'H:mm:ss AM TZ',
								'longDateTime':		'MMMM D, YYYY H:mm:ss AM TZ',
								'isoDate':			'YYYY-MM-DD',
								'isoTime':			'hh:mm:ss',
								'isoDateTime':		'YYYY-MM-DD\'T\'hh:mm:ss',
								'isoFullDateTime':	'YYYY-MM-DD\'T\'hh:mm:ss.lll',

								'cookie':			'WWW, DD MMM YYYY hh:mm:ss TZ'
							};
							var dayAbbrev		= [ 'Sun', 'Mon', 'Tue', 'Wed', 'Thr', 'Fri', 'Sat' ];
							var dayName			= [ 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'	];
							var monthAbbrev		= [ 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec' ];
							var monthName		= [ 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December' ];

					return	function(mask, utc)
							{
								if(Number.isNaN(this.valueOf()))
									return 'Invalid Date';
								else
								{
									mask   = masks[mask] || mask || masks['default'];

									var _		= utc ? 'getUTC' : 'get';
									var da		= this[_ + 'Date']();
									var dy		= this[_ + 'Day']();
									var mo		= this[_ + 'Month']();
									var yr		= this[_ + 'FullYear']();
									var ho		= this[_ + 'Hours']();
									var mi		= this[_ + 'Minutes']();
									var se		= this[_ + 'Seconds']();
									var ms		= this[_ + 'Milliseconds']();
									var o		= utc ? 0 : this.getTimezoneOffset();
									var flags	=
									{
										h:			ho,										//Hours (24)
										hh:			String(ho).pad(2),						//Hours (24)
										H:			ho % 12 || 12,							//Hours (12)
										HH:			String(ho % 12 || 12).pad(2),			//Hours (12)
										m:			mi,										//Minutes
										mm:			String(mi).pad(2),						//Minutes
										s:			se,										//Seconds
										ss:			String(se).pad(2),						//Seconds
										l:			ms,										//Milliseconds
										ll:			String(ms).pad(3),						//Milliseconds
										YYYY:		String(yr<1?-yr+1:yr).pad(4),			//Year
										YY:			String((yr<1?-yr+1:yr) % 100).pad(2),	//Year
										M:			String(mo+1),							//Month
										MM:			String(mo+1).pad(2),					//Month
										MMM:		monthAbbrev[mo],						//Month
										MMMM:		monthName[mo],							//Month
										D:			da,										//Day
										DD:			String(da).pad(2),						//Day
										W:			dayAbbrev[dy],							//WeekDay
										WWW:		dayName[dy],							//WeekDay
										AM:			ho < 12 ? 'AM'   : 'PM',				//AM/PM
										PM:			ho < 12 ? 'AM'   : 'PM',				//AM/PM
										TZ:			utc||o===0 ? 'GMT' : ('GMT' + (o < 0 ? '+' : '-') + String(Math.abs(o) / 60).pad(2) + String(Math.abs(o) % 60).pad(2))
									};

									return mask.replace
									(	token,
										function($0)
										{
											return ($0 in flags) ? flags[$0] : $0.slice(1, $0.length - 1);
										}
									);
								}
							};
						}
					)()
				}
			);
		}

		if(!('today' in Date.prototype))
		{
			Object.defineProperty
			(	Date.prototype,
				'today',
				{
					enumerable:		false,
					configurable:	false,
					writable:		false,
					value:			function()
					{
						var today		= new Date();
						var tomorrow	= new Date(today.getTime() + 24 * 60 * 60 * 1000);
						var yesterday	= new Date(today.getTime() - 24 * 60 * 60 * 1000);

						if(this.getFullYear() === today.getFullYear() && this.getMonth() === today.getMonth() && this.getDate() === today.getDate())
							return 'Today, ' + this.format('H:mm AM');
						else if(this.getFullYear() === tomorrow.getFullYear() && this.getMonth() === tomorrow.getMonth() && this.getDate() === tomorrow.getDate())
							return 'Tomorrow, ' + this.format('H:mm AM');
						else if(this.getFullYear() === yesterday.getFullYear() && this.getMonth() === yesterday.getMonth() && this.getDate() === yesterday.getDate())
							return 'Yesterday, ' + this.format('H:mm AM');
						else
						return this.format('D MMM YYYY H:mm AM');
					}
				}
			);
		}

		if(!('ago' in Date.prototype))
		{
			Object.defineProperty
			(	Date.prototype,
				'ago',
				{
					enumerable:		false,
					configurable:	false,
					writable:		false,
					value:			function(prefixAgo, prefixFromNow)
					{
						var text	= String.empty;
						var now		= new Date();
						var diff	= (now.getTime() - this.getTime()) / 1000; //Difference in seconds
						var sign	= 1;

						if(diff < 0)	{ sign = -1; diff *= -1; }

						var d		= Math.floor((diff) / (24 * 60 * 60));
						var h		= Math.floor((diff - d * 24 * 60 * 60) / (60 * 60));
						var m		= Math.floor((diff - d * 24 * 60 * 60 - h * 60 * 60) / (60));
						var s		= Math.floor((diff - d * 24 * 60 * 60 - h * 60 * 60 - m * 60));
						if(d > 90)
						{
							text += this.format('MMM D YYYY');
							sign = 0;
						}
						else
						if(d > 30)
						{
							text += this.format('MMM D');
							sign = 0;
						}
						else
						if(d > 0)
						{
							text += d + (d > 1 ? ' days' : ' day');
							if(d < 4)
								text += ', ' + h + (h > 1 ? ' hours' : ' hour');
						}
						else
						if(h > 0)
						{
							text += h + (h > 1 ? ' hours' : ' hour');
							if(h < 4)
								text += ', ' + m + (m > 1 ? ' minutes' : ' minute');
						}
						else
						if(m > 0)
						{
							text += m + (m > 1 ? ' minutes' : ' minute');
							if(m < 4)
								text += ', ' + s + (s > 1 ? ' seconds' : ' second');
						}
						else
						{
							text += s + (s > 1 ? ' seconds' : ' second');
						}

						if(sign === 1)						text += ' ago';
						if(sign === -1)						text += ' from now';
						if(sign === 1 && prefixAgo)			text  = prefixAgo + ' ' + text;
						if(sign === -1 && prefixFromNow)	text  = prefixFromNow + ' ' + text;

						return text;
					}
				}
			);
		}

		//Additional SQL formatting values
		//							HH:			pad(H % 12 || 12),
		//							SSSS:		H * 3600 + M * 60 + s,
		//							'A.M.':		H < 12 ? 'A.M.' : 'P.M.',
		//							'P.M.':		H < 12 ? 'A.M.' : 'P.M.',
		//							am:			H < 12 ? 'am'   : 'pm',
		//							'a.m.':		H < 12 ? 'a.m.' : 'p.m.',
		//							pm:			H < 12 ? 'am'   : 'pm',
		//							'p.m.':		H < 12 ? 'a.m.' : 'p.m.',
		//							'Y,YYY':	Y,
		//							Y:			(Y<1?-Y+1:Y) % 10,
		//							BC:			Y < 1 ? 'BC'    : 'AD',
		//							'B.C.':		Y < 1 ? 'B.C.'  : 'A.D.',
		//							AD:			Y < 1 ? 'BC'    : 'AD',
		//							'A.D.':		Y < 1 ? 'B.C.'  : 'A.D.',
		//							bc:			Y < 1 ? 'bc'    : 'ad',
		//							'b.c.':		Y < 1 ? 'b.c.'  : 'a.d.',
		//							ad:			Y < 1 ? 'bc'    : 'ad',
		//							'a.d.':		Y < 1 ? 'b.c.'  : 'a.d.',
		//							MONTH:		dF.i18n.monthName[M].toUpperCase(),
		//							Month:		dF.i18n.monthName[M],
		//							month:		dF.i18n.monthName[M].toLowerCase(),
		//							MON:		dF.i18n.monthAbbrev[M].toUpperCase(),
		//							Mon:		dF.i18n.monthAbbrev[M],
		//							mon:		dF.i18n.monthAbbrev[M].toLowerCase(),
		//							DAY:		dF.i18n.dayName[D].toUpperCase(),
		//							Day:		dF.i18n.dayName[D],
		//							day:		dF.i18n.dayName[D].toLowerCase(),
		//							DY:			dF.i18n.dayAbbrev[D].toUpperCase(),
		//							Dy:			dF.i18n.dayAbbrev[D],
		//							dy:			dF.i18n.dayAbbrev[D].toLowerCase(),
		//							///DDD:		Day of Year (1-366),
		//							D:			D+1,
		//							//W:		Week of the month,
		//							//WW:		Week of the year,
		//							CC:			pad(Math.floor(Y/100)),
		//							//J:		Days since Jan 1 4712 BC,
		//							//Q:		Quarter,
		//							//RM:		Month in roman numerals (UC),
		//							//rm:		Month in roman numerals (LC),
		//Original
		//							d:    d,
		//							dd:   pad(d),
		//							ddd:  dF.i18n.dayNames[D],
		//							dddd: dF.i18n.dayNames[D + 7],
		//							m:    m + 1,
		//							mm:   pad(m + 1),
		//							mmm:  dF.i18n.monthNames[m],
		//							mmmm: dF.i18n.monthNames[m + 12],
		//							yy:   String(y).slice(2),
		//							yyyy: y,
		//							h:    H % 12 || 12,
		//							hh:   pad(H % 12 || 12),
		//							H:    H,
		//							HH:   pad(H),
		//							M:    M,
		//							MM:   pad(M),
		//							s:    s,
		//							ss:   pad(s),
		//							l:    pad(L, 3),
		//							L:    pad(L > 99 ? Math.round(L / 10) : L),
		//							t:    H < 12 ? "a"  : "p",
		//							tt:   H < 12 ? "am" : "pm",
		//							T:    H < 12 ? "A"  : "P",
		//							TT:   H < 12 ? "AM" : "PM",
		//							Z:    utc ? "UTC" : (String(date).match(timezone) || [""]).pop().replace(timezoneClip, ""),
		//							o:    (o > 0 ? "-" : "+") + pad(Math.floor(Math.abs(o) / 60) * 100 + Math.abs(o) % 60, 4),
		//							S:    ["th", "st", "nd", "rd"][d % 10 > 3 ? 0 : (d % 100 - d % 10 != 10) * d % 10]

		/***************************************************************************************************************************************************************************
		*                                                                                                                                                                          *
		*  TTTTTTTTTT  IIIIIIIIII  MM      MM  EEEEEEEEEE                                                                                                                          *
		*      TT          II      MMMM  MMMM  EE                                                                                                                                  *
		*      TT          II      MM  MM  MM  EE                                                                                                                                  *
		*      TT          II      MM      MM  EEEEEE                                                                                                                              *
		*      TT          II      MM      MM  EE                                                                                                                                  *
		*      TT          II      MM      MM  EE                                                                                                                                  *
		*      TT      IIIIIIIIII  MM      MM  EEEEEEEEEE                                                                                                                          *
		*                                                                                                                                                                          *
		***************************************************************************************************************************************************************************/

		if(!('Time' in Global))
		{
			Object.defineProperty
			(	Global,
				'Time',
				{
					enumerable:		true,
					configurable:	false,
					writable:		false,
					value:			function(h, m, s, ms)
					{
						if(h === null)
						{
							var d = new Date();
							this.clicks = (d.getHours() * 3600000) + (d.getMinutes() * 60000) + (d.getSeconds() * 1000) + (d.getMilliseconds());
						}
						else
						{
							this.clicks = (h ? h * 3600000 : 0) + (m ? m * 60000 : 0) + (s ? s * 1000 : 0) + (ms ? ms : 0);
						}

						return this;
					}
				}
			);

			Object.defineProperties
			(	Time.prototype,
				{
					getMilliseconds:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:			function() { return this.clicks % 1000; }
					},
					getSeconds:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:			function() { return Math.floor(this.clicks / 1000) % 60; }
					},
					getMinutes:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:			function() { return Math.floor(this.clicks / 60000) % 60; }
					},
					getHours:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:			function() { return Math.floor(this.clicks / 3600000); }
					},
					getTime:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:			function() { return this.clicks; }
					},
					setMilliseconds:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:			function(x) { this.clicks = this.getHours() * 3600000 + this.getMinutes() * 60000 + this.getSeconds() * 1000 + x; }
					},
					setSeconds:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:			function(x) { this.clicks = this.getHours() * 3600000 + this.getMinutes() * 60000 + x * 1000 + this.getMilliseconds(); }
					},
					setMinutes:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:			function(x) { this.clicks = this.getHours() * 3600000 + x * 60000 + this.getSeconds() * 1000 + this.getMilliseconds(); }
					},
					setHours:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:			function(x) { this.clicks = x * 3600000 + this.getMinutes() & 60000 + this.getSeconds() * 1000 + this.getMilliseconds(); }
					},
					format:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:
						(	function()
							{
								var token = /[hHmsl]{1,2}|AM|PM|"[^"]*"|'[^']*'/g;

						return	function(mask)
								{
									var H = this.getHours();
									var M = this.getMinutes();
									var S = this.getSeconds();
									var L = this.getMilliseconds();
									if(mask)
									{
										var flags =
										{
											h:		H,
											hh:		H.pad(2),
											H:		(H % 12 || 12),
											HH:		(H % 12 || 12).pad(2),
											m:		M,
											mm:		M.pad(2),
											s:		S,
											ss:		S.pad(2),
											l:		L,
											ll:		L.pad(3),
											AM:		H < 12 ? 'AM' : 'PM',
											PM: H < 12 ? 'AM' : 'PM'
										};

										return mask.replace
										(	token,
											function($0)
											{
												return ($0 in flags) ? flags[$0] : $0.slice(1, $0.length - 1);
											}
										);
									}
									else
									{
										return H.pad(2) + ':' + M.pad(2) + ':' + S.pad(2) + (L ? ('.' + L.pad(3)) : String.empty);
									}
								};
							}
						)()
					},
					toString:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:			function() { return this.format(); },
					},
				}
			);
		}

		/***************************************************************************************************************************************************************************
		*                                                                                                                                                                          *
		*  IIIIIIIIII  NN      NN  TTTTTTTTTT  EEEEEEEEEE  RRRRRRRR    VV      VV      AA      LL                                                                                  *
		*      II      NN      NN      TT      EE          RR      RR  VV      VV    AA  AA    LL                                                                                  *
		*      II      NNNN    NN      TT      EE          RR      RR  VV      VV  AA      AA  LL                                                                                  *
		*      II      NN  NN  NN      TT      EEEEEE      RRRRRRRR    VV      VV  AAAAAAAAAA  LL                                                                                  *
		*      II      NN    NNNN      TT      EE          RR  RR      VV      VV  AA      AA  LL                                                                                  *
		*      II      NN      NN      TT      EE          RR    RR      VV  VV    AA      AA  LL                                                                                  *
		*  IIIIIIIIII  NN      NN      TT      EEEEEEEEEE  RR      ER      VV      AA      AA  LLLLLLLLLL                                                                          *
		*                                                                                                                                                                          *
		***************************************************************************************************************************************************************************/

		if(!('Interval' in Global))
		{
			Object.defineProperty
			(	Global,
				'Interval',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(d, h, m, s, ms)
					{
						var sign = 1;

						if(Object.isNullOrUndefined(d))
						{
							d = h = m = s = ms = 0;
						}
						else
						if(Object.isNullOrUndefined(h))
						{
							ms	= d;
							d	= h = m = s = 0;
						}
						else
						if(typeof d === 'string' || d instanceof String)
						{
							if(d[0] === '-')
							{
								sign	= -1;
								d		= d.slice(1);
							}

							var matches = d.match(/^(\d{1,2})(?::(\d\d)(?::(\d\d)(?::(\d\d))?)?)?(?:\.(\d{1,3}))?$/);
							if(matches)
							{
								d	= Number(matches[1]);
								h	= Number(matches[2]);
								m	= Number(matches[3]);
								s	= Number(matches[4]);
								ms	= Number(matches[5]);

								while(Number.isNaN(s))
								{
									s = m;
									m = h;
									h = d;
									d = 0;
								}
							}
							else
							{
								d = h = m = s = ms = 0;
							}
						}

						this.clicks = sign * ((d ? d * 86400000 : 0) + (h ? h * 3600000 : 0) + (m ? m * 60000 : 0) + (s ? s * 1000 : 0) + (ms ? ms : 0));
					}
				}
			);

			Object.defineProperties
			(	Interval.prototype,
				{
					getDays:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:			function() { return Math.sign(this.clicks) * Math.floor(Math.abs(this.clicks) / 86400000); }
					},
					getHours:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:			function() { return Math.sign(this.clicks) * Math.floor(Math.abs(this.clicks) / 3600000) % 24; }
					},
					getMinutes:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:			function() { return Math.sign(this.clicks) * Math.floor(Math.abs(this.clicks) / 60000) % 60; }
					},
					getSeconds:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:			function() { return Math.sign(this.clicks) * Math.floor(Math.abs(this.clicks) / 1000) % 60; }
					},
					getMilliseconds:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:			function() { return Math.sign(this.clicks) * Math.floor(Math.abs(this.clicks)) % 1000; }
					},
					totalSeconds:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:			function() { return Math.sign(this.clicks) * Math.floor(Math.abs(this.clicks) / 1000); }
					},
					totalMilliseconds:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:			function() { return this.clicks; }
					},
					format:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:
						(	function()
							{
								var token = /[dmhsl]{1,2}|"[^"]*"|'[^']*'/g;

						return	function(mask)
								{
									var D;
									var S;
									var M;
									var H;
									var L;
									var flags;

									if(mask)
									{
										D		= this.getDays();
										S		= this.getSeconds();
										M		= this.getMinutes();
										H		= this.getHours();
										L		= this.getMilliseconds();
										flags	=
										{
											d:		D,
											dd:		D.pad(2),
											m:		M,
											mm:		M.pad(2),
											h:		H,
											hh:		H.pad(2),
											s:		S,
											ss:		S.pad(2),
											l:		L,
											ll:		L.pad(3)
										};

										return	mask.replace
										(	token,
											function($0)
											{
												return ($0 in flags) ? flags[$0] : $0.slice(1, $0.length - 1);
											}
										);
									}
									else
									{
										D		= this.getDays();
										H		= this.getHours();
										M		= this.getMinutes();
										S		= this.getSeconds();
										L		= this.getMilliseconds();

										return ((D | H | M | S | L) ?
										(((D) ? (D + 'd ') : String.empty) +
										((D && (M || S || L)) || H ? (H + 'h ') : String.empty) +
										((D && (S || L)) || (H && (S || L)) || M ? (M + 'm ') : String.empty) +
										((D || H || M || S || L) ? ((S + L / 1000) + 's ') : String.empty)) : '0s').replace(/ $/, String.empty);
									}
								};
							}
						)()
					},
					toString:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:			function() { return this.format(); }
					},
				}
			);
		}

		/***************************************************************************************************************************************************************************
		*                                                                                                                                                                          *
		*    GGGGGG    UU      UU  IIIIIIIIII  DDDDDDDD                                                                                                                            *
		*  GG      GG  UU      UU      II      DD      DD                                                                                                                          *
		*  GG          UU      UU      II      DD      DD                                                                                                                          *
		*  GG  GGGGGG  UU      UU      II      DD      DD                                                                                                                          *
		*  GG      GG  UU      UU      II      DD      DD                                                                                                                          *
		*  GG      GG  UU      UU      II      DD      DD                                                                                                                          *
		*    GGGGGGGG    UUUUUU    IIIIIIIIII  DDDDDDDD                                                                                                                            *
		*                                                                                                                                                                          *
		***************************************************************************************************************************************************************************/

		if(!('Guid' in Global))
		{
			Object.defineProperty
			(	Global,
				'Guid',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function() { throw new Error('The Guid object is not callable'); }
				}
			);

			Object.defineProperties
			(	Guid,
				{
					newGuid:
					{
						enumerable:		true,
						configurable:	false,
						writable:		false,
						value:			function()
						{
							var d = new Date().getTime();

							if(window.performance && typeof window.performance.now === 'function')
								d += performance.now(); //use high-precision timer if available

							return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace
							(	/[xy]/g,
								function(c)
								{
									var r = (d + Math.random() * 16) % 16 | 0;
									d = Math.floor(d / 16);

									return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
								}
							);
						},
					},
				}
			);
		}

		/***************************************************************************************************************************************************************************
		*                                                                                                                                                                          *
		*    CCCCCC       OOOO        OOOO     KK      KK  IIIIIIIIII  EEEEEEEEEE    SSSSSS                                                                                        *
		*  CC      CC   OO    OO    OO    OO   KK    KK        II      EE          SS      SS                                                                                      *
		*  CC          OO      OO  OO      OO  KK  KK          II      EE            SS                                                                                            *
		*  CC          OO      OO  OO      OO  KKKK            II      EEEEEE          SS                                                                                          *
		*  CC          OO      OO  OO      OO  KK  KK          II      EE                SS                                                                                        *
		*  CC      CC   OO    OO    OO    OO   KK    KK        II      EE          SS      SS                                                                                      *
		*    CCCCCC       OOOO        OOOO     KK      KK  IIIIIIIIII  EEEEEEEEEE    SSSSSS                                                                                        *
		*                                                                                                                                                                          *
		***************************************************************************************************************************************************************************/

		if(!('Cookies' in Global))
		{
			(	function()
				{
					var yummy = {};

					if(document.cookie)
					{
						var allCookies = document.cookie.split(';');

						for(var i = 0; i < allCookies.length; ++i)
						{
							var c = allCookies[i].split('=');

							while(c[0].charAt(0) === ' ')
								c[0] = c[0].substring(1);

							yummy[decodeURIComponent(c[0])] = decodeURIComponent(c[1]);
						}
					}

					Object.defineProperty
					(	Global,
						'Cookies',
						{
							enumerable:		true,
							writable:		false,
							configurable:	false,
							value:			function() { throw new Error('The Cookie object is not callable'); }
						}
					);

					Object.defineProperties
					(	Cookies,
						{
							get:
							{
								enumerable:		true,
								writable:		false,
								configurable:	false,
								value:			function(name)
								{
									return yummy[name];
								},
							},
							add:
							{
								enumerable:		true,
								writable:		false,
								configurable:	false,
								value:			function(name, value, expires)
								{
									var cookie = name + '=' + encodeURIComponent(value) + '; Path=/';

									if(expires)
										cookie += '; Expires=' + new Date(expires).format('cookie', true);
									document.cookie = cookie;
									yummy[name] = value;
								},
							},
							del:
							{
								enumerable:		true,
								writable:		false,
								configurable:	false,
								value:			function(name)
								{
									document.cookie = name + '=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT';
									delete yummy[name];
								}
							}
						}
					);
				}
			)();
		}

		/***************************************************************************************************************************************************************************
		*                                                                                                                                                                          *
		*    QQQQQQ    UU      UU  EEEEEEEEEE  RRRRRRRR    YY      YY    SSSSSS    TTTTTTTTTT  RRRRRRRR    IIIIIIIIII  NN      NN    GGGGGG                                        *
		*  QQ      QQ  UU      UU  EE          RR      RR    YY  YY    SS      SS      TT      RR      RR      II      NN      NN  GG      GG                                      *
		*  QQ      QQ  UU      UU  EE          RR      RR      YY        SS            TT      RR      RR      II      NNNN    NN  GG                                              *
		*  QQ      QQ  UU      UU  EEEEEE      RRRRRRRR        YY          SS          TT      RRRRRRRR        II      NN  NN  NN  GG  GGGGGG                                      *
		*  QQ  QQ  QQ  UU      UU  EE          RR  RR          YY            SS        TT      RR  RR          II      NN    NNNN  GG      GG                                      *
		*  QQ    QQQQ  UU      UU  EE          RR    RR        YY      SS      SS      TT      RR    RR        II      NN      NN  GG      GG                                      *
		*    QQQQQQQQ    UUUUUU    EEEEEEEEEE  RR      RR      YY        SSSSSS        TT      RR      RR  IIIIIIIIII  NN      NN    GGGGGGGG                                      *
		*                                                                                                                                                                          *
		***************************************************************************************************************************************************************************/

		if(!('QueryString' in Global))
		{
			(	function()
				{
					var vars = {};
					var q = document.URL.split('?');
					if(q[1])
					{
						q = q[1].split('&');

						for(var i = 0; i < q.length; i++)
						{
							var hash = q[i].split('=');
							vars[hash[0]] = hash[1];
						}
					}

					Object.defineProperty
					(	Global,
						'QueryString',
						{
							enumerable:		true,
							writable:		false,
							configurable:	false,
							value:			function() { throw new Error('The QueryString object is not callable'); }
						}
					);

					Object.defineProperties
					(	QueryString,
						{
							get:
							{
								enumerable:		true,
								writable:		false,
								configurable:	false,
								value:			function(name)
								{
									return vars[name];
								}
							}
						}
					);
				}
			)();
		}

		/***************************************************************************************************************************************************************************
		*                                                                                                                                                                          *
		*      AA      RRRRRRRR    RRRRRRRR        AA      YY       YY                                                                                                             *
		*    AA  AA    RR      RR  RR      RR    SS  SS     YY    YY                                                                                                               *
		*   AA     AA  RR      RR  RR      RR  AA      AA     YYYY                                                                                                                 *
		*  AAAAAAAAAA  RRRRRRRR    RRRRRRRR    AAAAAAAAAA      YY                                                                                                                  *
		*  AA      AA  RR  RR      RR  RR      AA      AA      YY                                                                                                                  *
		*  AA      AA  RR    RR    RR    RR    AA      AA      yy                                                                                                                  *
		*  AA      AA  RR      RR  RR      RR  AA      AA      YY                                                                                                                  *
		*                                                                                                                                                                          *
		***************************************************************************************************************************************************************************/

		if(!('remove' in Array.prototype))
		{
			Object.defineProperty
			(	Array.prototype,
				'remove',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function(from, to)
					{
						var rest = this.slice((to || from) + 1 || this.length);
						this.length = from < 0 ? this.length + from : from;
						return this.push.apply(this, rest);
					}
				}
			);
		}

		if(!('removeValue' in Array.prototype))
		{
			Object.defineProperty
			(	Array.prototype,
				'removeValue',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function(value)
					{
						var index = this.indexOf(value);

						if(index >= 0)
							this.remove(index, index);
						return this;
					}
				}
			);
		}

		if(!('removeAllValues' in Array.prototype))
		{
			Object.defineProperty
			(	Array.prototype,
				'removeAllValues',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function(value)
					{
						var index;

						while((index = this.indexOf(value)) >= 0)
							this.remove(index, index);
						return this;
					}
				}
			);
		}

		if(!('coordinate' in Array.prototype))
		{
			Object.defineProperty
			(	Array.prototype,
				'coordinate',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function(and, comma)
					{
						var text = String.empty;
						var first = true;

						for(var i = 0; i < this.length; i++)
						{
							if(!first)
								text += (i === this.length - 1) ? ' ' + ( and || 'and') + ' ' : (comma || ',') + ' ';
							text	+= this[i];
							first	 = false;
						}

						return text;
					}
				}
			);
		}

		/***************************************************************************************************************************************************************************
		*               ll           fff       ll    ll                                                                                                                            *
		*  pppp   ooo    l   y   y  f     i     l     l                                                                                                                            *
		*  p   p o   o   l    y y   fff         l     l                                                                                                                            *
		*  pppp  o   o   l     y    f     i     l     l                                                                                                                            *
		*  p      ooo  lllll  y     f     i   lllll lllll                                                                                                                          *
		*  p                 y                                                                                                                                                     *
		***************************************************************************************************************************************************************************/

		if(!('from' in Array))
		{
			Object.defineProperty
			(	Array,
				'from',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:
					(	function()
						{
							// Reference: https://people.mozilla.org/~jorendorff/es6-draft.html#sec-array.from
							var toStr		= Object.prototype.toString;
							var isCallable	= function(fn) { return typeof fn === 'function' || toStr.call(fn) === '[object Function]'; };
							var toInteger	= function(value)
							{
								var number	= Number(value);

								if(Number.isNaN(number))
									return 0;
								else
								if(number === 0 || !Number.isFinite(number))
									return number;
								else
									return (number > 0 ? 1 : -1) * Math.floor(Math.abs(number));
							};
							var toLength	= function(value)
							{
								var len		= toInteger(value);
								return Math.min(Math.max(len, 0), Number.MAX_SAFE_INTEGER);
							};

					// The length property of the from method is 1.
					return	function(arrayLike)
							{
								if(Object.isNullOrUndefined(arrayLike))
									throw new TypeError('Array.from requires an array-like object - not null or undefined');

								var C		= this;
								var items	= Object(arrayLike);
								var mapFn	= arguments.length > 1 ? arguments[1] : void undefined;
								var T;

								if(typeof mapFn !== 'undefined')
								{
									if(!isCallable(mapFn))
										throw new TypeError('Array.from: when provided, the second argument must be a function');
								}

								if(arguments.length > 2)
									T = arguments[2];

								var len		= toLength(items.length);
								var A		= isCallable(C) ? Object(new C(len)) : new Array(len);
								var k		= 0;
								var kValue;

								while(k < len)
								{
									kValue = items[k];
									if(mapFn)
										A[k] = typeof T === 'undefined' ? mapFn(kValue, k) : mapFn.call(T, kValue, k);
									else
										A[k] = kValue;
									k += 1;
								}

								A.length = len;
								return A;
							};
						}
					)()
				}
			);
		}

		if(!('isArray' in Array))
		{
			Object.defineProperty
			(	Array,
				'isArray',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function(arg) { return Object.prototype.toString.call(arg) === '[object Array]'; }
				}
			);
		}

		if(!('of' in Array))
		{
			Object.defineProperty
			(	Array,
				'of',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:			function() { return Array.prototype.slice.call(arguments); }
				}
			);
		}

		if(!('copyWithin' in Array.prototype))
		{
			Object.defineProperty
			(	Array.prototype,
				'copyWithin',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function(target, start /*, end*/)
					{
						if(Object.isNullOrUndefined(this))
							throw new TypeError('this is null or not defined');

						var O				= Object(this);
						var len				= O.length >>> 0;
						var relativeTarget	= target >> 0;
						var to				= relativeTarget < 0 ? Math.max(len + relativeTarget, 0) : Math.min(relativeTarget, len);
						var relativeStart	= start >> 0;
						var from			= relativeStart < 0 ? Math.max(len + relativeStart, 0) : Math.min(relativeStart, len);
						var end				= arguments[2];
						var relativeEnd		= end === undefined ? len : end >> 0;
						var fin				= relativeEnd < 0 ? Math.max(len + relativeEnd, 0) : Math.min(relativeEnd, len);
						var count			= Math.min(fin - from, len - to);
						var direction		= 1;

						if(from < to && to < (from + count))
						{
							direction	 = -1;
							from		+= count - 1;
							to			+= count - 1;
						}

						while(count > 0)
						{
							if(from in O)
								O[to] = O[from];
							else
								delete O[to];
							from	+= direction;
							to		+= direction;
							count--;
						}

						return O;
					}
				}
			);
		}

		//Array.prototype.entries returns a iterator...

		if(!('fill' in Array.prototype))
		{
			Object.defineProperty
			(	Array.prototype,
				'fill',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function(value)
					{
						if(Object.isNullOrUndefined(this))
							throw new TypeError('this is null or not defined');

						var O				= Object(this);
						var len				= O.length >>> 0;
						var start			= arguments[1];
						var relativeStart	= start >> 0;
						var k				= relativeStart < 0 ? Math.max(len + relativeStart, 0) : Math.min(relativeStart, len);
						var end				= arguments[2];
						var relativeEnd		= end === undefined ? len : end >> 0;
						var fin				= relativeEnd < 0 ? Math.max(len + relativeEnd, 0) : Math.min(relativeEnd, len);

						while(k < fin)
						{
							O[k] = value;
							k++;
						}

						return O;
					}
				}
			);
		}

		if(!('find' in Array.prototype))
		{
			Object.defineProperty
			(	Array.prototype,
				'find',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function(predicate)
					{
						if(Object.isNullOrUndefined(this))
							throw TypeError('Array.prototype.find called on null or undefined');

						if(typeof predicate !== 'function')
							throw TypeError('predicate must be a function');

						var list	= Object(this);
						var length	= list.length >>> 0;
						var thisArg = arguments[1];
						var value;

						for(var i = 0; i < length; i++)
						{
							value = list[i];
							if(predicate.call(thisArg, value, i, list))
								return value;
						}
						return undefined;
					}
				}
			);
		}

		if(!('findIndex' in Array.prototype))
		{
			Object.defineProperty
			(	Array.prototype,
				'findIndex',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function(predicate)
					{
						if(Object.isNullOrUndefined(this))
							throw TypeError('Array.prototype.findIndex called on null or undefined');

						if(typeof predicate !== 'function')
							throw TypeError('predicate must be a function');

						var list	= Object(this);
						var length	= list.length >>> 0;
						var thisArg = arguments[1];
						var value;

						for(var i = 0; i < length; i++)
						{
							value = list[i];
							if(predicate.call(thisArg, value, i, list))
								return i;
						}
						return -1;
					}
				}
			);
		}

		//Array.prototype.key returns an iterator

		if(!('includes' in Array.prototype))
		{
			Object.defineProperty
			(	Array.prototype,
				'includes',
				{
					enumerable:		false,
					writable:		false,
					configurable:	false,
					value:			function(searchElement /*, fromIndex*/)
					{
						var O		= Object(this);
						var len		= parseInt(O.length) || 0;

						if(len === 0)
							return false;

						var n		= parseInt(arguments[1]) || 0;
						var k;

						if(n >= 0)
							k = n;
						else
						{
							k = len + n;
							if(k < 0)
								k = 0;
						}

						var currentElement;
						while (k < len)
						{
							currentElement = O[k];
							if(searchElement === currentElement || Number.isNaN(searchElement) && Number.isNaN(currentElement))
								return true;
							k++;
						}
						return false;
					}
				}
			);
		}

		//Array.prototype.values return iterator

		/***************************************************************************************************************************************************************************
		*                                                                                                                                                                          *
		*  TTTTTTTTTT  YY      YY  PPPPPPPP    EEEEEEEEEE  DDDDDDDD        AA      RRRRRRRR    RRRRRRRR        AA      YY       YY                                                 *
		*      TT       YY    YY   PP      PP  EE          DD      DD    AA  AA    RR      RR  RR      RR    SS  SS     YY    YY                                                   *
		*      TT        YY  YY    PP      PP  EE          DD      DD   AA     AA  RR      RR  RR      RR  AA      AA     YYYY                                                     *
		*      TT         YYYY     PPPPPPPP    EEEEEE      DD      DD  AAAAAAAAAA  RRRRRRRR    RRRRRRRR    AAAAAAAAAA      YY                                                      *
		*      TT          YY      PP          EE          DD      DD  AA      AA  RR  RR      RR  RR      AA      AA      YY                                                      *
		*      TT          YY      PP          EE          DD      DD  AA      AA  RR    RR    RR    RR    AA      AA      yy                                                      *
		*      TT          YY      PP          EEEEEEEEEE  DDDDDDDD    AA      AA  RR      RR  RR      RR  AA      AA      YY                                                      *
		*                                                                                                                                                                          *
		***************************************************************************************************************************************************************************/

		if(!('dataURL' in ArrayBuffer.prototype))
		{	Object.defineProperty
			(	ArrayBuffer.prototype,
				'dataURL',
				{
					enumerable:		false,
					configurable:	false,
					writable:		false,
					value:			function(mimeType)
					{
						var dataURL	= 'data:' + mimeType + ';base64,';
						var bytes	= new Uint8Array(this);
						var data	= String.empty;
						for(var i = 0; i < bytes.length; ++i)
								data += String.fromCharCode(bytes[i]);
						dataURL += btoa(data);
						return dataURL;
					}
				}
			)
		}

		if(!('dataURL' in Int8Array.prototype))
		{
			Object.defineProperty
			(	Int8Array.prototype,
				'dataURL',
				{
					enumerable:		false,
					configurable:	false,
					writable:		false,
					value:			function(mimeType) { return this.buffer.dataURL(mimeType); }
				}
			)
		}

		if(!('dataURL' in Uint8Array.prototype))
		{
			Object.defineProperty
			(	Uint8Array.prototype,
				'dataURL',
				{
					enumerable:		false,
					configurable:	false,
					writable:		false,
					value:			function(mimeType) { return this.buffer.dataURL(mimeType); }
				}
			)
		}

		if(!('dataURL' in Uint8ClampedArray.prototype))
		{
			Object.defineProperty
			(	Uint8ClampedArray.prototype,
				'dataURL',
				{
					enumerable:		false,
					configurable:	false,
					writable:		false,
					value:			function(mimeType) { return this.buffer.dataURL(mimeType); }
				}
			)
		}

		if(!('dataURL' in Int16Array.prototype))
		{
			Object.defineProperty
			(	Int16Array.prototype,
				'dataURL',
				{
					enumerable:		false,
					configurable:	false,
					writable:		false,
					value:			function(mimeType) { return this.buffer.dataURL(mimeType); }
				}
			)
		}

		if(!('dataURL' in Uint16Array.prototype))
		{
			Object.defineProperty
			(	Uint16Array.prototype,
				'dataURL',
				{
					enumerable:		false,
					configurable:	false,
					writable:		false,
					value:			function(mimeType) { return this.buffer.dataURL(mimeType); }
				}
			)
		}

		if(!('dataURL' in Int32Array.prototype))
		{
			Object.defineProperty
			(	Int32Array.prototype,
				'dataURL',
				{
					enumerable:		false,
					configurable:	false,
					writable:		false,
					value:			function(mimeType) { return this.buffer.dataURL(mimeType); }
				}
			)
		}

		if(!('dataURL' in Uint32Array.prototype))
		{
			Object.defineProperty
			(	Uint32Array.prototype,
				'dataURL',
				{
					enumerable:		false,
					configurable:	false,
					writable:		false,
					value:			function(mimeType) { return this.buffer.dataURL(mimeType); }
				}
			)
		}

		if(!('dataURL' in Float32Array.prototype))
		{
			Object.defineProperty
			(	Float32Array.prototype,
				'dataURL',
				{
					enumerable:		false,
					configurable:	false,
					writable:		false,
					value:			function(mimeType) { return this.buffer.dataURL(mimeType); }
				}
			)
		}

		if(!('dataURL' in Float64Array.prototype))
		{
			Object.defineProperty
			(	Float64Array.prototype,
				'dataURL',
				{
					enumerable:		false,
					configurable:	false,
					writable:		false,
					value:			function(mimeType) { return this.buffer.dataURL(mimeType); }
				}
			)
		}

		/***************************************************************************************************************************************************************************
		*                                                                                                                                                                          *
		*  KK      KK  EEEEEEEEEE  YY      YY    CCCCCC       OOOO     DDDDDDDD    EEEEEEEEEE                                                                                      *
		*  KK    KK    EE          YY      YY  CC      CC   OO    OO   DD      DD  EE                                                                                              *
		*  KK  KK      EE            YY  YY    CC          OO      OO  DD      DD  EE                                                                                              *
		*  KKKK        EEEEEE          YY      CC          OO      OO  DD      DD  EEEEEE                                                                                          *
		*  KK  KK      EE              YY      CC          OO      OO  DD      DD  EE                                                                                              *
		*  KK    KK    EE              YY      CC      CC   OO    OO   DD      DD  EE                                                                                              *
		*  KK      KK  EEEEEEEEEE      YY        CCCCCC       OOOO     DDDDDDDD    EEEEEEEEEE                                                                                      *
		*                                                                                                                                                                          *
		***************************************************************************************************************************************************************************/

		if(!('Keycode' in Global))
		{
			Object.defineProperty
			(	Global,
				'Keycode',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:
					{
						escape:			 27,
						f1:				112,
						f2:				113,
						f3:				114,
						f4:				115,
						f5:				116,
						f6:				117,
						f7:				118,
						f8:				119,
						f9:				120,
						f10:			121,
						f11:			122,
						f12:			123,
						prtScr:			 44,
						scrollLock:		145,
						pause:			 19,
						grave:			192,
						key1:			 49,
						key2:			 50,
						key3:			 51,
						key4:			 52,
						key5:			 53,
						key6:			 54,
						key7:			 55,
						key8:			 56,
						key9:			 57,
						key0:			 48,
						dash:			189,
						equals:			187,
						backspace:		  8,
						tab:			  9,
						q:				 81,
						w:				 87,
						e:				 69,
						r:				 82,
						t:				 84,
						y:				 89,
						u:				 85,
						i:				 73,
						o:				 79,
						p:				 80,
						openBracket:	219,
						closeBracket:	221,
						backSlash:		220,
						capsLock:		 20,
						a:				 65,
						s:				 83,
						d:				 68,
						f:				 70,
						g:				 71,
						h:				 72,
						j:				 74,
						k:				 75,
						l:				 76,
						semiColon:		186,
						quote:			222,
						enter:			 13,
						shift:			 16,
						z:				 90,
						x:				 88,
						c:				 67,
						v:				 86,
						b:				 66,
						n:				 78,
						m:				 77,
						comma:			188,
						period:			190,
						slash:			191,
						ctrl:			 17,
						leftWindow:		 91,
						alt:			 18,
						space:			 32,
						rightWindow:	 92,
						menu:			 93,
						ins:			 45,
						home:			 36,
						pageUp:			 33,
						del:			 46,
						end:			 35,
						pageDown:		 34,
						arrowUp:		 38,
						arrowLeft:		 37,
						arrowDown:		 40,
						arrowRight:		 39,
						numLock:		144,
						divide:			111,
						multiply:		106,
						subtract:		109,
						numpad7:		103,
						numpad8:		104,
						numpad9:		105,
						add:			107,
						numpad4:		100,
						numpad5:		101,
						numpad6:		102,
						numpad1:		 97,
						numpad2:		 98,
						numpad3:		 99,
						numpad0:		 96,
						decimalPoint:	110
					}
				}
			);
		}

		/***************************************************************************************************************************************************************************
		*                                                                                                                                                                          *
		*  MM      MM     OOOO     UU      UU    SSSSSS    EEEEEEEEEE  BBBBBBBB    UU      UU  TTTTTTTTTT  TTTTTTTTTT     OOOO     NN      NN                                      *
		*  MMM    MMM   OO    OO   UU      UU  SS      SS  EE          BB      BB  UU      UU      TT          TT       OO    OO   NNNN    NN                                      *
		*  MMMM  MMMM  OO      OO  UU      UU    SS        EE          BB      BB  UU      UU      TT          TT      OO      OO  NN NN   NN                                      *
		*  MM MMMM MM  OO      OO  UU      UU      SS      EEEEEE      BBBBBBBB    UU      UU      TT          TT      OO      OO  NN  NN  NN                                      *
		*  MM  MM  MM  OO      OO  UU      UU        SS    EE          BB      BB  UU      UU      TT          TT      OO      OO  NN   NN NN                                      *
		*  MM      MM   OO    OO   UU      UU  SS      SS  EE          BB      BB  UU      UU      TT          TT       OO    OO   NN    NNNN                                      *
		*  MM      MM     OOOO       UUUUUU      SSSSSS    EEEEEEEEEE  BBBBBBBB      UUUUUU        TT          TT         OOOO     NN      NN                                      *
		*                                                                                                                                                                          *
		***************************************************************************************************************************************************************************/

		if(!('MouseButton' in Global))
		{
			Object.defineProperty
			(	Global,
				'MouseButton',
				{
					enumerable:		true,
					writable:		false,
					configurable:	false,
					value:
					{
						left:			1,
						middle:			2,
						right:			3,
					}
				}
			);
		}

		/***************************************************************************************************************************************************************************
		*                                                                                                                                                                          *
		*    CCCCCC    HH      HH      AA      RRRRRRRR      CCCCCC       OOOO     DDDDDDDD    EEEEEEEEEE                                                                          *
		*  CC      CC  HH      HH    AA  AA    RR      RR  CC      CC   OO    OO   DD      DD  WEE                                                                                 *
		*  CC          HH      HH  AA      AA  RR      RR  CC          OO      OO  DD      DD  EE                                                                                  *
		*  CC          HHHHHHHHHH  AAAAAAAAAA  RRRRRRRR    CC          OO      OO  DD      DD  EEEEEE                                                                              *
		*  CC          HH      HH  AA      AA  RR  RR      CC          OO      OO  DD      DD  EE                                                                                  *
		*  CC      CC  HH      HH  AA      AA  RR    RR    CC      CC   OO    OO   DD      DD  EE                                                                                  *
		*    CCCCCC    HH      HH  AA      AA  RR      RR    CCCCCC       OOOO     DDDDDDDD    EEEEEEEEEE                                                                          *
		*                                                                                                                                                                          *
		***************************************************************************************************************************************************************************/

		if(!('Charcode' in Global))
		{
			Object.defineProperty
			(	Global,
				'Charcode',
				{
					enumerable:		true,
					configurable:	false,
					writable:		false,
					value:
					{
						' ':   32, '!':   33, '"':   34, '#':   35, '$':   36, '%':   37, '&':   38, "'":   39,
						'(':   40, ')':   41, '*':   42, '+':   43, ',':   44, '-':   45, '.':   46, '/':   47,
						'0':   48, '1':   49, '2':   50, '3':   51, '4':   52, '5':   53, '6':   54, '7':   55,
						'8':   56, '9':   57, ':':   58, ';':   59, '<':   60, '=':   61, '>':   62, '?':   63,
						'@':   64, 'A':   65, 'B':   66, 'C':   67, 'D':   68, 'E':   69, 'F':   70, 'G':   71,
						'H':   72, 'I':   73, 'J':   74, 'K':   75, 'L':   76, 'M':   77, 'N':   78, 'O':   79,
						'P':   80, 'Q':   81, 'R':   82, 'S':   83, 'T':   84, 'U':   85, 'V':   86, 'W':   87,
						'X':   88, 'Y':   89, 'Z':   90, '[':   91, '\\':  92, ']':   93, '^':   94, '_':   95,
						'`':   96, 'a':   97, 'b':   98, 'c':   99, 'd':  100, 'e':  101, 'f':  102, 'g':  103,
						'h':  104, 'i':  105, 'j':  106, 'k':  107, 'l':  108, 'm':  109, 'n':  110, 'o':  111,
						'p':  112, 'q':  113, 'r':  114, 's':  115, 't':  116, 'u':  117, 'v':  118, 'w':  119,
						'x':  120, 'y':  121, 'z':  122, '{':  123, '|':  124, '}':  125, '~':  126
					}
				}
			);
		}

		/***************************************************************************************************************************************************************************
		*                                                                                                                                                                          *
		*    CCCCCC       OOOO     LL             OOOO     RRRRRRRR                                                                                                                *
		*  CC      CC   OO    OO   LL           OO    OO   RR      RR                                                                                                              *
		*  CC          OO      OO  LL          OO      OO  RR      RR                                                                                                              *
		*  CC          OO      OO  LL          OO      OO  RRRRRRRR                                                                                                                *
		*  CC          OO      OO  LL          OO      OO  RR  RR                                                                                                                  *
		*  CC      CC   OO    OO   LL           OO    OO   RR    RR                                                                                                                *
		*    CCCCCC       OOOO     LLLLLLLLLL     OOOO     RR      RR                                                                                                              *
		*                                                                                                                                                                          *
		***************************************************************************************************************************************************************************/

		if(!('Color' in Global))
		{
			Object.defineProperty
			(	Global,
				'Color',
				{
					enumerable:		true,
					configurable:	true,
					writable:		true,
					value:			{}
				}
			);

			Object.defineProperty
			(	Color,
				'RGB',
				{
					enumerable:		true,
					configurable:	true,
					writable:		false,
					value:			function(r, g, b)
					{
						if(Array.isArray(r))
						{
							this.r	= r[0];
							this.g	= r[1];
							this.b	= r[2];
						}
						else
						{
							this.r	= r;
							this.g	= g;
							this.b	= b;
						}
					}
				}
			);

			Object.defineProperties
			(	Color.RGB.prototype,
				{
					compareTo:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:			function(that)
						{
							var	rmean	= (this.r + that.r) / 2;
							var r		= this.r - that.r;
							var g		= this.g - that.g;
							var b		= this.b - that.b;
							return Math.sqrt(((2+(rmean/256))*r*r) + (4*g*g) + ((2 + ((255-rmean)/256))*b*b));

							//return this.toXYZ().toLAB().compareTo(that.toXYZ().toLAB());
						}
					},
					toHSL:
					{	enumerable:		false,
						configurable:	false,
						writable:		false,
						value:			function()
						{
							var	r		= this.r / 255;
							var	g		= this.g / 255;
							var b		= this.b / 255;

							var	min		= Math.min(r,g,b);
							var max		= Math.max(r,g,b);
							var delta	= max-min;
							var h		= 0;
							var s		= 0;
							var l		= (max+min)/2;
							if(delta !== 0)		//gray
							{					//Chromatic
								if(l < 0.5)	s = delta / (max + min);
								else		s = delta / (2 - max - min)

								var deltaR = (((max - r) / 6) + (max / 2 )) / max;
								var deltaG = (((max - g) / 6) + (max / 2 )) / max;
								var deltaB = (((max - b) / 6) + (max / 2 )) / max;

								if(r === max)
									h = deltaB - deltaG;
								else
								if(g === max)
									h = (1 / 3) + deltaR - deltaB;
								else
								if(b === max)
									h = (2 / 3) + deltaG - deltaR;

								if(h < 0) h += 1;
								if(h > 1) h -= 1;
							}

							return new Color.HSL(h, s, l);
						}
					},
					toHSV:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:			function()
						{
							var r		= (this.r / 255 );
							var g		= (this.b / 255 );
							var b		= (this.b / 255 );
							var min		= Math.min(r,g,b);
							var max		= Math.max(r,g,b);
							var delta	= max - min;
							var h		= 0;
							var s		= 0;
							var	v		= max;

							if(delta !== 0)					//gray
							{								//chromatic
								s = delta / max;

								var deltaR = (((max - r) / 6) + (max / 2 )) / max;
								var deltaG = (((max - g) / 6) + (max / 2 )) / max;
								var deltaB = (((max - b) / 6) + (max / 2 )) / max;

								if(r === max)
									h = deltaB - deltaG;
								else
								if (g === max)
									h = deltaR - deltaB + (1 / 3);
								else
								if (b === max)
									h = deltaG - deltaR + (2 / 3);

								if ( h < 0 ) h += 1;
								if ( h > 1 ) h -= 1;
							}

							return new Color.HSV(h, s, v);
						}
					},
					toXYZ:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:			function()
						{
							var	r	= this.r / 255;
							var g	= this.g / 255;
							var b	= this.b / 255;

							if(r > 0.04045)	r = Math.pow((r + 0.055)/1.055, 2.4) * 100; else r = r / 0.1292;
							if(g > 0.04045) g = Math.pow((g + 0.055)/1.055, 2.4) * 100; else g = g / 0.1292;
							if(b > 0.04045) b = Math.pow((b + 0.055)/1.055, 2.4) * 100; else b = b / 0.1292;

							var x	= (r * 0.4124) + (g * 0.3576) + (b * 0.1805);
							var y	= (r * 0.2126) + (g * 0.7152) + (b * 0.0722);
							var z	= (r * 0.0193) + (g * 0.1192) + (b * 0.9505);

							return new Color.XYZ(x,y,z);
						}
					},
				}
			);

			Object.defineProperty
			(	Color,
				'HSL',
				{
					enumerable:		true,
					configurable:	true,
					writable:		true,
					value:			function(h, s, l)
					{
						this.h = h;
						this.s = s
						this.l = l;
					}
				}
			);

			(	function()
				{
					function hue2RGB(v1, v2, vH)
					{
						if(vH < 0) vH += 1;
						if(vH > 1) vH -= 1;
						if((6 * vH) < 1) return (v1 + (v2 - v1) * 6 * vH);
						if((2 * vH) < 1) return (v2);
						if((3 * vH) < 2) return (v1 + (v2 - v1) * ((2 / 3) - vH) * 6);
						return (v1);
					};

					Object.defineProperties
					(	Color.HSL.prototype,
						{
							toRGB:
							{
								enumerable:		false,
								configurable:	false,
								writable:		false,
								value:			function()
								{
									var	r	= 0;
									var g	= 0;
									var b	= 0;

									if(this.s === 0)
									{
										r = this.l * 255;
										g = this.l * 255;
										b = this.l * 255;
									}
									else
									{
										var v2	= (this.l < 0.5) ? v2 = this.l * (1 + this.s) : v2 = (this.l + this.s) - (this.s * this.l);
										var v1 = 2 * this.l - v2;

										r = 255 * hue2RGB( v1, v2, this.h + (1/3));
										g = 255 * hue2RGB( v1, v2, this.h);
										b = 255 * hue2RGB( v1, v2, this.h - (1/3));
									}

									return new Color.RGB(r, g, b);
								}
							}
						}
					);
				}
			)();

			Object.defineProperty
			(	Color,
				'HSV',
				{
					enumerable:		true,
					configurable:	false,
					writable:		false,
					value:			function(h, s, v)
					{
						this.h = h;
						this.s = s;
						this.v = v;
					}
				}
			);

			Object.defineProperties
			(	Color.HSV.prototype,
				{
					toRGB:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:			function()
						{
							var r	= 0;
							var g	= 0;
							var b	= 0;

							if(this.s === 0)
							{
								r = this.v * 255;
								g = this.v * 255;
								b = this.v * 255;
							}
							else
							{
								var h	= this.h * 6;	if(h === 6) h = 0;      //h must be < 1
								var i	= Math.floor(h);
								var	v1	= this.v * (1 - this.S);
								var v2	= this.v * (1 - this.S * (h - i));
								var v3	= this.v * (1 - this.S * (1 - (h - i)));

								if      (i === 0) { r = this.v;	g = v3;		b = v1;		}
								else if (i === 1) { r = v2;		g = this.v;	b = v1;		}
								else if (i === 2) { r = v1;		g = this.v;	b = v3;		}
								else if (i === 3) { r = v1;		g = v2;		b = this.v;	}
								else if (i === 4) { r = v3;		g = v1;		b = this.v;	}
								else              { r = this.v;	g = v1;		b = v2;		}
							}

							r = r * 255;
							g = g * 255;
							b = b * 255;

							return new Color.RGB(r, g, b);
						}
					}
				}
			);

			Object.defineProperty
			(	Color,
				'XYZ',
				{
					enumerable:		true,
					configurable:	true,
					writable:		true,
					value:			function(x, y, z)
					{
						this.x = x;
						this.y = y;
						this.z = z;
					}
				}
			);

			Object.defineProperties
			(	Color.XYZ.prototype,
				{
					toLAB:
					{
						enumerable:		false,
						configurable:	false,
						writable:		false,
						value:			function()
						{
							var x	= this.x / 95.047;
							var y	= this.y / 100;
							var z	= this.z / 108.883;

							if(x > 0.008856) x = Math.pow(x, 1/3); else x = (7.787 * x) + (16/116);
							if(y > 0.008856) y = Math.pow(y, 1/3); else y = (7.787 * y) + (16/116);
							if(z > 0.008856) z = Math.pow(z, 1/3); else z = (7.787 * z) + (16/116);

							var l	= 116 * y - 16;
							var a	= 500 * (x - y);
							var b	= 200 * (y - z);

							return new Color.LAB(l, a, b);
						}
					}
				}
			);

			Object.defineProperty
			(	Color,
				'LAB',
				{
					enumerable:		true,
					configurable:	true,
					writable:		true,
					value:			function(l, a, b)
					{
						this.l = l;
						this.a = a;
						this.b = b;
					}
				}
			);

			(	function()
				{
					function cieLab2Hue(a, b)			//Function returns CIE-H° value
					{
						var bias = 0
						if(a >= 0 && b == 0 ) return 0;
						if(a <  0 && b == 0 ) return 180;
						if(a == 0 && b >  0 ) return 90;
						if(a == 0 && b <  0 ) return 270;
						if(a >  0 && b >  0 ) bias = 0;
						if(a <  0           ) bias = 180;
						if(a >  0 && b <  0 ) bias = 360;
						return Math.degrees( Math.atan( b / a ) ) + bias;
					}

					Object.defineProperties
					(	Color.LAB.prototype,
						{
							compareTo:
							{
								enumerable:		false,
								configurable:	false,
								writable:		false,
								value:			function(that)
								{
									//var c1	= Math.sqrt((this.a*this.a) + (this.b*this.b));
									//var c2	= Math.sqrt((that.a*that.a) + (that.b*that.b));
									//var dc	= c1-c2;
									//var dl	= this.l - that.l;
									//var da	= this.a - that.a;
									//var db	= this.b - that.b;
									//var dh	= Math.sqrt((da*da) + (db*db) + (dc*dc));
									//var v1	= dl;
									//var v2	= dc / (1+(0.045 * c1));
									//var v3	= dh / (1+(0.015 * c1));
									//return Math.sqrt((v1*v1) + (v2*v2) + (v3*v3));
									return this.deltaE1994(that);
								}
							},
							deltaE:
							{
								enumerable:		false,
								configurable:	false,
								writable:		false,
								value:			function(that)
								{
									return Math.sqrt(Math.pow(this.l - that.l, 2) + Math.pow(this.a - that.b, 2) + Math.pow(this.b - that.b, 2));
								}
							},
							deltaE1994:
							{
								enumerable:		false,
								configurable:	false,
								writable:		false,
								value:			function(that)
								{
									var wL		= 1.00;
									var wC		= 1.00;
									var wH		= 1.00;

									var c1		= Math.sqrt((this.a*this.a) + (this.b*this.b));
									var c2		= Math.sqrt((that.a*that.a) + (that.b*that.b));
									var dl		= this.l - that.l;
									var dc		= c1 - c2;
									var de		= Math.sqrt(Math.pow(this.l-that.l, 2) + Math.pow(this.a-that.a, 2) + Math.pow(this.b-that.b, 2));
									var dh		= (Math.sqrt(de) > (Math.sqrt(Math.abs(dl)) + Math.sqrt(Math.abs(dc))))
												? Math.sqrt((de*de) + (dl*dl) + (dc*dc))
												: 0;
									var sc		= 1 + (0.045 * c1);
									var sh		= 1 + (0.015 * c1);

									dl /= wL;
									dc /= wC * sc;
									dh /= wH * sh;

									return Math.sqrt((dl*dl) + (dc*dc) + (dh*dh));
								}
							},
							deltaE2000:
							{
								enumerable:		false,
								configurable:	false,
								writable:		false,
								value:			function(that)
								{
									//var wL		= 1.00;
									//var wC		= 1.00;
									//var wH		= 1.00;

									//var c1		= Math.sqrt(Math.pow(this.a, 2) + Math.pow(this.b, 2));
									//var c2		= Math.sqrt(Math.pow(that.a, 2) + Math.pow(that.b, 2));
									//var cx		= (c1 + c2)/2;
									//var gx		= 0.5 * (1 - Math.sqrt(Math.pow(cx, 7) / (Math.pow(cx, 7) + Math.pow(25, 7))));
									//var nn		= (1 + gx) * this.a;
									//c1			= Math.sqrt(Math.pow(nn, 2) + Math.pow(this.b, 2));
									//var h1		= cieLab2Hue(nn, this.b);
									//nn			= (1 + gx) * that.a;
									//c2			= Math.sqrt(Math.pow(nn, 2) + Math.pow(that.b, 2));
									//var h2		= cieLab2Hue(nn, that.b);
									//var dl		= that.l - this.l;
									//var dc		= c2 - c1;
									//var dh;

									//if((c1 * c2) === 0)
									//	dh = 0;
									//else
									//{
									//	nn = /*round12*/h2 - h1;
									//	if(Math.abs(nn) <= 180)
									//		dh = h2 - h1;
									//	else
									//	if(nn > 180)
									//		dh = h2 - h1 - 360;
									//	else
									//		dh = h2 - h1 + 360;
									//}
									//dh			= 2 * Math.sqrt(c1 * c2) * Math.sin(Math.radians(dh/2));
									//var lx		= (this.l + that.l) / 2;
									//var cy		= (c1 + c2) / 2;
									//var hx;

									//if((c1*c2) === 0)
									//	hx = h1 + h2;
									//else
									//{
									//	nn = Math.abs(/*round12*/h1 - h2);
									//	if(nn > 180)
									//	{
									//		if((h2 + h1) < 360)
									//			hx = h1 + h2 + 360;
									//		else
									//			hx = h1 + h2 - 360;
									//	}
									//	else
									//		hx = h1 + h2;
									//	hx /= 2;
									//}

									//var tx	= 1 - (0.17 * (Math.cos(Math.radians(hx - 30))     + 0.24)
									//					* (Math.cos(Math.radians(hx * 2))      + 0.32)
									//					* (Math.cos(Math.radians(hx * 3 + 6))  - 0.20)
									//					* (Math.cos(Math.radians(hx * 4 - 63))));
									//var ph	= 30 * Math.exp( -Math.pow((hx - 275)/25, 2) );
									//var rc	= 2 * Math.sqrt(Math.pow(cy, 7)/(Math.pow(cy, 7) + Math.pow(25, 7)));
									//var sl	= 1 + ((0.015 * Math.pow(lx-50, 2) / Math.sqrt(20 + Math.pow(lx-50, 2))));
									//var sc	= 1 + (0.045 * cy);
									//var sh	= 1 + (0.015 * cy * tx);
									//var rt	= -Math.sin(Math.radians(2*ph)) * rc;
									//dl		= dl / (wL * sl);
									//dc		= dc / (wC * sc);
									//dh		= dh / (wH * sh);

									//return Math.sqrt(Math.pow(dl, 2) + Math.pow(dc, 2) + (rt*dc*dh));

									var c1		= Math.sqrt(Math.pow(this.a, 2) + Math.pow(this.b, 2));
									var c2		= Math.sqrt(Math.pow(that.a, 2) + Math.pow(that.b, 2));

									var c_		= (c1 + c2) / 2.0;

									var g		= 0.5 * (1 - Math.sqrt(Math.pow(c_, 7) / (Math.pow(c_, 7) + Math.pow(25, 7))));

									var a1$		= (1.0 + g) * this.a;
									var a2$		= (1.0 + g) * this.b;

									var c1$		= Math.sqrt(Math.pow(a1$, 2) + Math.pow(this.b, 2));
									var c2$		= Math.sqrt(Math.pow(a2$, 2) + Math.pow(that.b, 2));

									var h1$;
									if(this.b === 0 && a1$ === 0)
										h1$ = 0;
									else
									{
										h1$ = Math.degrees(Math.atan2(this.b, a1$));
										if(h1$ < 0)
											h1$ += 360;
									}
									var h2$;
									if(that.b === 0 && a2$ === 0)
										h2$ = 0;
									else
									{
										h2$ = Math.degrees(Math.atan2(that.b, a2$));
										if(h2$ < 0)
											h2$ += 360;
									}


									var	dl$		= that.l - this.l;

									var dc$		= c2$ - c1$;

									var dh$;
									if((c1$ * c2$) === 0)
										dh$ = 0;
									else
									{
										dh$ = h2$ - h1$;
										if(dh$ < -180)
											dh$ += 360;
										else
										if(dh$ > 180)
											dh$ -= 360;
									}
									dh$ = 2 * Math.sqrt(c1$ * c2$) * Math.sin(Math.radians(dh$ / 2));

									var l_$	= (this.l + that.l) / 2;
									var c_$ = (c1$ + c2$) / 2;
									var h_$;
									if((c1$ * c2$) === 0)
										h_$ = h1$ + h2$;
									else
									if(Math.abs(h1$ - h2$) < 180)
										h_$ = (h1$ + h2$) / 2;
									else
									{
										if((h1$ + h2$) < 360)
											h_$ = (h1$ + h2$ + 360)/2;
										else
											h_$ = (h1$ + h2$ - 360)/2;
									}

									var t	= 1 - (0.17 * Math.cos(h_$ - Math.radians(30)))    +
												  (0.24 * Math.cos(Math.radians(2 * h_$)))     +
												  (0.32 * Math.cos(Math.radians(3 * h_$ + 6))) +
												  (0.20 * Math.cos(Math.radians(4 * h_$ - 63)));
									var dt	= 30 * Math.degrees(Math.exp(-Math.pow(Math.radians((h_$ - 275) / 25), 2)));
									var	rc	= 2 * Math.sqrt(Math.pow(c_$, 7) / (Math.pow(c_$, 7) + Math.pow(25, 7)));
									var sl	= 1 + ((0.015 * Math.pow(l_$ - 50, 2)) / Math.sqrt(20 + Math.pow(l_$ - 50, 2)));
									var sc	= 1 + (0.045 * c_$);
									var sh	= 1 + (0.015 * c_$ * t);
									var rt	= -Math.sin(Math.radians(2 * dt)) * rc;


									return Math.sqrt
									(	Math.pow(dl$ / (1.0 /*kL*/ * sl), 2) +
										Math.pow(dc$ / (1.0 /*kC*/ * sc), 2) +
										Math.pow(dh$ / (1.0 /*kH*/ * sh), 2) +
										(rt + (dc$ / (1.0 /*kC*/ * sc)) * (dh$ / (1.0 /*kH*/ * sh)))
									);


								}
							},


							toXYZ:
							{
								enumerable:		false,
								configurable:	false,
								writable:		false,
								value:			function(that)
								{
									var y	= (this.l + 16) / 116;
									var x	= (this.a / 500) + y;
									var z	= y - (this.b / 200);

									if(y*y*y > 0.008856) y = y*y*y; else y = (y - 16/116) / 7.787;
									if(x*x*x > 0.008856) x = x*x*x; else x = (x - 16/116) / 7.787;
									if(z*z*z > 0.008856) z = z*z*z; else z = (z - 16/116) / 7.787;

									return new Color.XYZ(x * 95.047, y * 100.000, z * 108.883);
								}
							},
						}
					);
				}
			)();
		}
	}
)(jQuery);
