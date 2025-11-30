class Complex
{
	constructor(real: number, img: number)
	{
		this.real	= real;
		this.img	= img;
	}

	public		real:		number;
	public		img:		number;

	public		plus(c: Complex): Complex
	{
		return new Complex(this.real + c.real, this.img + c.img);
	}

	public		minus(c: Complex): Complex
	{
		return new Complex(this.real - c.real, this.img - c.img);
	}

	public		times(c: Complex): Complex
	{
		return new Complex(this.real * c.real - this.img * c.img,
						   this.real * c.img  + this.img * c.real);
	}

	public		timesScalar(s: number): Complex
	{
		return new Complex(this.real * s,this.img * s);
	}

	public		conjugate(): Complex
	{
		return new Complex(this.real, -this.img);
	}

	public		print(): string
	{
		return `${this.real} ${this.img}`;
	}
}
