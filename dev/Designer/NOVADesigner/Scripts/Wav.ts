namespace Wav
{
	class Binary
	{
		constructor(arrayBuffer: ArrayBuffer, mimeType: string)
		{
			this.ab			= arrayBuffer;
			this.mimeType	= mimeType;
			this.dv			= new DataView(arrayBuffer);
			this.byteLength	= this.dv.byteLength;
			this.pos		= 0;
		}

		private ab:					ArrayBuffer;
		private mimeType:			string;
		private dv:					DataView;

		public byteLength:			number;
		public pos:					number;

		//#region char
		public char(size: number): string
		{
			if(this.pos + size > this.byteLength)	size = this.byteLength - this.pos;
			let r		 =	'';

			for(let i = 0; i < size; ++i)
			{
				r +=	String.fromCharCode(this.dv.getUint8(this.pos));
				this.pos++;
			}
			while(r.charCodeAt(r.length-1) === 0) r = r.substr(0, r.length-1);
			return r;
		}
		//#endregion
		//#region word
		public word(): number
		{
			if(this.pos + 2 > this.byteLength) { this.pos = this.byteLength; return 0; }
			let r		 =	this.dv.getUint8(this.pos  ) <<  0 |
							this.dv.getUint8(this.pos+1) <<  8;

			this.pos	+=	2;
			return r < 0? 0 : r;
		}
		//#endregion
		//#region dword
		public dword(): number
		{
			if(this.pos + 4 > this.byteLength) { this.pos = this.byteLength; return 0; }
			let r		 =	this.dv.getUint8(this.pos  ) <<  0 |
							this.dv.getUint8(this.pos+1) <<  8 |
							this.dv.getUint8(this.pos+2) << 16 |
							this.dv.getUint8(this.pos+3) << 24;

			this.pos	+=	4;
			return r < 0 ? 0 : r;
		}
		//#endregion
		//#region dataURI
		public dataURI(): string
		{
			let base64			= '';
			let encodings		= 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
			let bytes			= new Uint8Array(this.ab);
			let byteLength		= bytes.byteLength;
			let byteRemainder	= byteLength % 3;
			let mainLength		= byteLength - byteRemainder;

			for (let i = 0; i < mainLength; i += 3)
			{
				let chunk	= bytes[i] << 16 | bytes[i + 1] << 8 | bytes[i + 2];
				let a		= (chunk & 16515072) >> 18;
				let b		= (chunk & 258048)   >> 12;
				let c		= (chunk & 4032)     >>  6;
				let d		= chunk & 63;

				base64 += encodings[a] + encodings[b] + encodings[c] + encodings[d];
			}
			if(byteRemainder === 1)
			{
				let chunk	= bytes[mainLength];
				let a		= (chunk & 252) >> 2;
				let b		= (chunk & 3)   << 4;

				base64 += encodings[a] + encodings[b] + '==';
			}
			else
			if(byteRemainder === 2)
			{
				let chunk	= bytes[mainLength] << 8 | bytes[mainLength + 1];
				let a		= (chunk & 64512) >> 10;
				let b		= (chunk & 1008)  >>  4;
				let c		= (chunk & 15)    <<  2;

				base64 += encodings[a] + encodings[b] + encodings[c] + '=';
			}
			return 'data:' + this.mimeType + ';base64,' + base64;
		}
		//#endregion
	}
	//#endregion
	//#region WAVparser
	export class Parser
	{
		constructor(arrayBuffer: ArrayBuffer, mimeType: string)
		{
			this.bin	= new Binary(arrayBuffer, mimeType);
			if(this.bin.char(4) === 'RIFF')
			{
				this.bin.dword();
				if(this.bin.char(4) === 'WAVE')
				{
					while(this.bin.pos < this.bin.byteLength)
					{
						let signature:	string	= this.bin.char(4).toUpperCase();
						let size:		number	= this.bin.dword();

						if(size & 1)	size++;
						let data:		Binary	= this.bin;
						let endData:	number	= data.pos + size;

						if(signature === 'FMT ')
						{
							this.compressionCode	= data.word();
							this.channels			= data.word();
							this.sampleRate			= data.dword();
							this.bytesPerSecond		= data.dword();
							this.blockAlign			= data.word();
							this.bitsPerSample		= data.word();

							if(this.dataLength)
							{
								this.duration = new Interval(0, 0, 0, this.dataLength / this.bytesPerSecond).format('mm:ss.ll');
							}
						}
						else
						if(signature === 'LIST')
						{
							let type	= data.char(4);

							if(type === 'INFO')
							{
								while(data.pos < endData)
								{
									let tag: string		= data.char(4);
									let len: number		= data.dword();

									if(len & 1)	len++;			//Compensate for files with bad tagging format
									let info: string	= data.char(len);

									switch(tag)
									{
										case 'IART':	this.artist		= info;				break;
										case 'ICMS':	this.commission	= info;				break;
										case 'ICMT':	this.comment	= info;				break;
										case 'ICOP':	this.copyright	= info;				break;
										case 'ICRD':
										{
											let date = new Date(info.replace(',', ' '));

											if(isNaN(<any>date))
												this.created = info;
											else
												this.created = date.format('mediumDateTime');
											break;
										}
										case 'IENG':	this.engineer	= info;				break;
										case 'IGNR':	this.genre		= info;				break;
										case 'IKEY':	this.keywords	= info;				break;
										case 'IMED':	this.medium		= info;				break;
										case 'INAM':	this.name		= info;				break;
										case 'IPRD':	this.title		= info;				break;
										case 'ISBJ':	this.subject	= info;				break;
										case 'ISFT':	this.software	= info;				break;
										case 'ISRC':	this.source		= info;				break;
										case 'ISRF':	this.sourceForm	= info;				break;
										case 'ITCH':	this.technician	= info;				break;
										case 'ITAG':	this.tag		= info;				break;
										case 'ILNG':	this.language	= info;				break;
										default:											break;
									}
								}
							}
						}
						else
						if(signature === 'DATA')
						{
							this.dataLength	= size;
							if(this.bytesPerSecond)
							{
								this.duration = new Interval(0, 0, 0, this.dataLength / this.bytesPerSecond).format('mm:ss.ll');
							}
						}
						this.bin.pos = endData;
					}
					this.ok			= true;
				}
				else
					this.ok = false;
			}
			else
				this.ok = false;
		}

		private bin:				Binary;
		private dataLength:			number;

		public compressionCode:		number;
		public channels:			number;
		public sampleRate:			number;
		public bytesPerSecond:		number;
		public blockAlign:			number;
		public bitsPerSample:		number;
		public artist:				string;
		public commission:			string;
		public comment:				string;
		public copyright:			string;
		public created:				string;
		public engineer:			string;
		public genre:				string;
		public keywords:			string;
		public medium:				string;
		public name:				string;
		public title:				string;
		public subject:				string;
		public software:			string;
		public source:				string;
		public sourceForm:			string;
		public technician:			string;
		public tag:					string;
		public language:			string;
		public duration:			string;
		public ok:					boolean;

	}
	//#endregion
}
