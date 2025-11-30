using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.NovaDataAccess.Applications;
using Npgsql;
using NpgsqlTypes;
using System.Collections.Generic;

namespace Eliza.Nova.Common.NovaDataAccess.Customers
{
    public static class CustomerDataAccess
	{
		public	static Dictionary<int, string>Get()
		{
			Dictionary<int, string>	names	= new Dictionary<int, string>();

			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand command = new NpgsqlCommand("SELECT id, name FROM customers", conn))
				{
					using(NpgsqlDataReader reader = command.ExecuteReader())
					{
						while(reader.Read())
						{
							names.Add((int)(reader["id"]), (string)(reader["name"]));
						}
						reader.Close();
					}
				}

				conn.Close();
			}

			return names;
		}

		public	static int New(int directoryID, out string name)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				int		count	= 1;
				name	= "New Customer";

				while(true)
				{
					using(NpgsqlCommand c = new NpgsqlCommand("SELECT id FROM customers WHERE lower(name) = :name", conn))
					{
						c.Parameters.Add(PostgreSQLClient.Parameter("name",				NpgsqlDbType.Text,		name.ToLower()	));
						if(c.ExecuteScalar() == null)	break;
						name = string.Format("New Customer ({0})", ++count);
					}
				}

				int	customerID;
				using(NpgsqlCommand c = new NpgsqlCommand("SELECT nextval('customers_id_seq')", conn))
				{
					customerID = (int)(long)c.ExecuteScalar();
				}

				using(NpgsqlCommand c = new NpgsqlCommand("INSERT INTO customers(id, name, directoryid) VALUES(:id, :name, :directoryID)", conn))
				{
					c.Parameters.Add(PostgreSQLClient.Parameter("id",			NpgsqlDbType.Integer,	customerID		));
					c.Parameters.Add(PostgreSQLClient.Parameter("name",			NpgsqlDbType.Text,		name			));
					c.Parameters.Add(PostgreSQLClient.Parameter("directoryID",	NpgsqlDbType.Integer,	directoryID		));
					c.ExecuteNonQuery();
				}

				conn.Close();

				return customerID;
			}
		}

		public	static string Rename(int ID,  string name)
		{
			string	newName	= name;

			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				int		count	= 1;
				while(true)
				{
					using(NpgsqlCommand c = new NpgsqlCommand("SELECT id FROM customers WHERE lower(name) = :name AND id != :id", conn))
					{
						c.Parameters.Add(PostgreSQLClient.Parameter("name",			NpgsqlDbType.Text,		newName		));
						c.Parameters.Add(PostgreSQLClient.Parameter("id",			NpgsqlDbType.Integer,	ID			));
						if(c.ExecuteScalar() == null)	break;
						newName = string.Format("{0} ({1})", name, ++count);
					}
				}

				using(NpgsqlCommand c = new NpgsqlCommand("UPDATE customers SET name = :name WHERE id = :id", conn))
				{
					c.Parameters.Add(PostgreSQLClient.Parameter("id",		NpgsqlDbType.Integer,	ID			));
					c.Parameters.Add(PostgreSQLClient.Parameter("name",		NpgsqlDbType.Text,		newName		));
					c.ExecuteNonQuery();
				}

				conn.Close();
			}

			return newName;
		}

		public	static void Delete(int ID)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand c = new NpgsqlCommand("DELETE FROM customers WHERE id = :id", conn))
				{
					c.Parameters.Add(PostgreSQLClient.Parameter("id",		NpgsqlDbType.Integer,	ID			));
					c.ExecuteNonQuery();
				}

				conn.Close();
			}
		}

		public static List<string> UniqueNames()
		{
			List<string>	names	= new List<string>();

			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand command = new NpgsqlCommand("SELECT DISTINCT LOWER(name) AS name FROM customers ORDER BY LOWER(name)", conn))
				{
					using(NpgsqlDataReader reader = command.ExecuteReader())
					{
						while(reader.Read())
						{
							names.Add((string)(reader["name"]));
						}
						reader.Close();
					}
				}

				conn.Close();
			}

			return names;
		}

      public static int GetCustomerIdForApplication(int applicationID)
		{
			Application app = ApplicationDataAccess.Load(applicationID);
			if (app == null)
				return 0;

			int customerId = 0;
			using (NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				//select c.name from customers c, programs p where p.id= 106 and c.id = p.customerid
				using (NpgsqlCommand c = new NpgsqlCommand("select c.id from customers c, programs p where p.id = :id and c.id = p.customerid", conn))
				{
					c.Parameters.Add(PostgreSQLClient.Parameter("id", NpgsqlDbType.Integer, app.ProgramId ));
					NpgsqlDataReader r = c.ExecuteReader();
					while (r.Read())
					{
						customerId = (int)r["id"];
					}
					r.Close();
				}

				conn.Close();
			}
			return customerId;
		}


	}
}