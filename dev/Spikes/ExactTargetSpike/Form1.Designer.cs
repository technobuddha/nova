namespace ExactTargetSpike
{
	partial class Form1
	{
		/// <summary>
		/// Required designer variable.
		/// </summary>
		private System.ComponentModel.IContainer components = null;

		/// <summary>
		/// Clean up any resources being used.
		/// </summary>
		/// <param name="disposing">true if managed resources should be disposed; otherwise, false.</param>
		protected override void Dispose(bool disposing)
		{
			if (disposing && (components != null))
			{
				components.Dispose();
			}
			base.Dispose(disposing);
		}

		#region Windows Form Designer generated code

		/// <summary>
		/// Required method for Designer support - do not modify
		/// the contents of this method with the code editor.
		/// </summary>
		private void InitializeComponent()
		{
			this.buttonPingExactTarget = new System.Windows.Forms.Button();
			this.textBoxResults = new System.Windows.Forms.TextBox();
			this.buttonSendAnEmail = new System.Windows.Forms.Button();
			this.textBoxReceiverEmailAddress = new System.Windows.Forms.TextBox();
			this.textBoxSenderName = new System.Windows.Forms.TextBox();
			this.textBoxSenderEmailAddress = new System.Windows.Forms.TextBox();
			this.textBoxSubject = new System.Windows.Forms.TextBox();
			this.labelReceiverEmailAddress = new System.Windows.Forms.Label();
			this.labelSenderEmailAddress = new System.Windows.Forms.Label();
			this.labelSenderName = new System.Windows.Forms.Label();
			this.labelSubject = new System.Windows.Forms.Label();
			this.textBoxHTMLEmailBody = new System.Windows.Forms.TextBox();
			this.labelHTMLEmailBody = new System.Windows.Forms.Label();
			this.SuspendLayout();
			// 
			// buttonPingExactTarget
			// 
			this.buttonPingExactTarget.Location = new System.Drawing.Point(53, 416);
			this.buttonPingExactTarget.Name = "buttonPingExactTarget";
			this.buttonPingExactTarget.Size = new System.Drawing.Size(125, 23);
			this.buttonPingExactTarget.TabIndex = 0;
			this.buttonPingExactTarget.Text = "Ping ExactTarget";
			this.buttonPingExactTarget.UseVisualStyleBackColor = true;
			this.buttonPingExactTarget.Click += new System.EventHandler(this.buttonGo_Click);
			// 
			// textBoxResults
			// 
			this.textBoxResults.Location = new System.Drawing.Point(53, 470);
			this.textBoxResults.Name = "textBoxResults";
			this.textBoxResults.Size = new System.Drawing.Size(1061, 20);
			this.textBoxResults.TabIndex = 1;
			// 
			// buttonSendAnEmail
			// 
			this.buttonSendAnEmail.Location = new System.Drawing.Point(236, 416);
			this.buttonSendAnEmail.Name = "buttonSendAnEmail";
			this.buttonSendAnEmail.Size = new System.Drawing.Size(124, 23);
			this.buttonSendAnEmail.TabIndex = 2;
			this.buttonSendAnEmail.Text = "Send An Email";
			this.buttonSendAnEmail.UseVisualStyleBackColor = true;
			this.buttonSendAnEmail.Click += new System.EventHandler(this.buttonSendAnEmail_Click);
			// 
			// textBoxReceiverEmailAddress
			// 
			this.textBoxReceiverEmailAddress.Location = new System.Drawing.Point(181, 83);
			this.textBoxReceiverEmailAddress.Name = "textBoxReceiverEmailAddress";
			this.textBoxReceiverEmailAddress.Size = new System.Drawing.Size(874, 20);
			this.textBoxReceiverEmailAddress.TabIndex = 3;
			// 
			// textBoxSenderName
			// 
			this.textBoxSenderName.Location = new System.Drawing.Point(181, 125);
			this.textBoxSenderName.Name = "textBoxSenderName";
			this.textBoxSenderName.Size = new System.Drawing.Size(874, 20);
			this.textBoxSenderName.TabIndex = 5;
			// 
			// textBoxSenderEmailAddress
			// 
			this.textBoxSenderEmailAddress.Location = new System.Drawing.Point(181, 173);
			this.textBoxSenderEmailAddress.Name = "textBoxSenderEmailAddress";
			this.textBoxSenderEmailAddress.Size = new System.Drawing.Size(874, 20);
			this.textBoxSenderEmailAddress.TabIndex = 7;
			// 
			// textBoxSubject
			// 
			this.textBoxSubject.Location = new System.Drawing.Point(181, 223);
			this.textBoxSubject.Name = "textBoxSubject";
			this.textBoxSubject.Size = new System.Drawing.Size(874, 20);
			this.textBoxSubject.TabIndex = 9;
			// 
			// labelReceiverEmailAddress
			// 
			this.labelReceiverEmailAddress.AutoSize = true;
			this.labelReceiverEmailAddress.Location = new System.Drawing.Point(50, 83);
			this.labelReceiverEmailAddress.Name = "labelReceiverEmailAddress";
			this.labelReceiverEmailAddress.Size = new System.Drawing.Size(125, 13);
			this.labelReceiverEmailAddress.TabIndex = 10;
			this.labelReceiverEmailAddress.Text = "Receiver Email Address :";
			// 
			// labelSenderEmailAddress
			// 
			this.labelSenderEmailAddress.AutoSize = true;
			this.labelSenderEmailAddress.Location = new System.Drawing.Point(50, 176);
			this.labelSenderEmailAddress.Name = "labelSenderEmailAddress";
			this.labelSenderEmailAddress.Size = new System.Drawing.Size(116, 13);
			this.labelSenderEmailAddress.TabIndex = 12;
			this.labelSenderEmailAddress.Text = "Sender Email Address :";
			// 
			// labelSenderName
			// 
			this.labelSenderName.AutoSize = true;
			this.labelSenderName.Location = new System.Drawing.Point(50, 128);
			this.labelSenderName.Name = "labelSenderName";
			this.labelSenderName.Size = new System.Drawing.Size(78, 13);
			this.labelSenderName.TabIndex = 14;
			this.labelSenderName.Text = "Sender Name :";
			// 
			// labelSubject
			// 
			this.labelSubject.AutoSize = true;
			this.labelSubject.Location = new System.Drawing.Point(50, 223);
			this.labelSubject.Name = "labelSubject";
			this.labelSubject.Size = new System.Drawing.Size(49, 13);
			this.labelSubject.TabIndex = 16;
			this.labelSubject.Text = "Subject :";
			// 
			// textBoxHTMLEmailBody
			// 
			this.textBoxHTMLEmailBody.Location = new System.Drawing.Point(181, 276);
			this.textBoxHTMLEmailBody.Name = "textBoxHTMLEmailBody";
			this.textBoxHTMLEmailBody.Size = new System.Drawing.Size(874, 20);
			this.textBoxHTMLEmailBody.TabIndex = 17;
			// 
			// labelHTMLEmailBody
			// 
			this.labelHTMLEmailBody.AutoSize = true;
			this.labelHTMLEmailBody.Location = new System.Drawing.Point(50, 278);
			this.labelHTMLEmailBody.Name = "labelHTMLEmailBody";
			this.labelHTMLEmailBody.Size = new System.Drawing.Size(98, 13);
			this.labelHTMLEmailBody.TabIndex = 18;
			this.labelHTMLEmailBody.Text = "HTML Email Body :";
			// 
			// Form1
			// 
			this.AutoScaleDimensions = new System.Drawing.SizeF(6F, 13F);
			this.AutoScaleMode = System.Windows.Forms.AutoScaleMode.Font;
			this.ClientSize = new System.Drawing.Size(1126, 607);
			this.Controls.Add(this.labelHTMLEmailBody);
			this.Controls.Add(this.textBoxHTMLEmailBody);
			this.Controls.Add(this.labelSubject);
			this.Controls.Add(this.labelSenderName);
			this.Controls.Add(this.labelSenderEmailAddress);
			this.Controls.Add(this.labelReceiverEmailAddress);
			this.Controls.Add(this.textBoxSubject);
			this.Controls.Add(this.textBoxSenderEmailAddress);
			this.Controls.Add(this.textBoxSenderName);
			this.Controls.Add(this.textBoxReceiverEmailAddress);
			this.Controls.Add(this.buttonSendAnEmail);
			this.Controls.Add(this.textBoxResults);
			this.Controls.Add(this.buttonPingExactTarget);
			this.Name = "Form1";
			this.Text = "Form1";
			this.ResumeLayout(false);
			this.PerformLayout();

		}

		#endregion

		private System.Windows.Forms.Button buttonPingExactTarget;
		private System.Windows.Forms.TextBox textBoxResults;
		private System.Windows.Forms.Button buttonSendAnEmail;
		private System.Windows.Forms.TextBox textBoxReceiverEmailAddress;
		private System.Windows.Forms.TextBox textBoxSenderName;
		private System.Windows.Forms.TextBox textBoxSenderEmailAddress;
		private System.Windows.Forms.TextBox textBoxSubject;
		private System.Windows.Forms.Label labelReceiverEmailAddress;
		private System.Windows.Forms.Label labelSenderEmailAddress;
		private System.Windows.Forms.Label labelSenderName;
		private System.Windows.Forms.Label labelSubject;
		private System.Windows.Forms.TextBox textBoxHTMLEmailBody;
		private System.Windows.Forms.Label labelHTMLEmailBody;
	}
}

