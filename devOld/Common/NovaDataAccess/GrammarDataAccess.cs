using Eliza.Nova.Common.ApplicationContent;
using Eliza.Nova.Common.ApplicationContent.Objects.Grammars;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Npgsql;
using NpgsqlTypes;
using System;
using System.Collections.Generic;
using System.IO;
using System.Text.RegularExpressions;

namespace Eliza.Nova.Common.NovaDataAccess.Grammars
{
	public static class GrammarDataAccess
	{
		#region Fields
		private static			Dictionary<string, GrammarDefinition>								_cache				= new Dictionary<string, GrammarDefinition>();
		private static			bool																_cacheLoaded		= false;
		private static			Dictionary<OutreachType, List<GrammarRule>>							_rules				= new Dictionary<OutreachType, List<GrammarRule>>();
		private static			Dictionary<OutreachType, Dictionary<string, List<List<string>>>>	_semantics			= new Dictionary<OutreachType, Dictionary<string, List<List<string>>>>();

		private static readonly	Regex																_mappingPattern		= new Regex(@"^(?<grammarName>[^\s:]+)\s*::\s*(\<(?<questionLabel>[^>]+)\>\s*)?(?<semantics>[^,:!]*)(,\s*(?<additional>[^:!]+))?(::\s*(?<regex>[^!]+))?(!.*)?$");
		#endregion

		#region Properties
		public static			Dictionary<string, GrammarDefinition>								Cache			{ get { if(!_cacheLoaded) LoadCache(); return _cache;					} }
		public static			bool																CacheLoaded		{ get { return _cacheLoaded;											} }
		public static			Dictionary<OutreachType, List<GrammarRule>>							Rules			{ get { if(!_cacheLoaded) LoadCache(); return _rules;					} }
		public static			Dictionary<OutreachType, Dictionary<string, List<List<string>>>>	Semantics		{ get { if(!_cacheLoaded) LoadCache(); return _semantics;				} }
		#endregion

		#region Methods
		public static void LoadCache(Action callback = null)
		{
			if(!_cacheLoaded)
			{
				lock(_cache)
				{
					using(NpgsqlConnection conn = PostgreSQLClient.Connect())
					{
						using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="SELECT name, json FROM grammardefinitions", Connection=conn })
						{
							using(NpgsqlDataReader reader = command.ExecuteReader())
							{
								while(reader.Read())
								{
									string				name	= reader["name"] as string;
									GrammarDefinition	gd		= BasicSerializer.DeserializeFromJson<GrammarDefinition>(reader["json"] as string);
									_cache.Add(name, gd);
								}
							}
						}
						conn.Close();
					}

					_cacheLoaded = true;
					Build();
				}
			}

			if(callback != null) callback();
		}

		private static void Build()
		{
			_rules.Clear();
			_semantics.Clear();

			foreach(GrammarDefinition gd in _cache.Values)
			{
				switch(gd.GrammarDefinitionType)
				{
					case GrammarDefinitionType.Mappings:
					{
						StringReader	sr = new StringReader(gd.Text);
						while(true)
						{
							string	line = sr.ReadLine();
							if(line == null) break;

							Match	match = _mappingPattern.Match(line);
							if(match.Success)
							{
								string			grammarName			= match.Groups["grammarName"].Value.Trim();
								string			questionLabel		= match.Groups["questionLabel"].Value.Trim();
								string			semanticsText		= match.Groups["semantics"].Value.Trim().ToUpper();
								string			additionalText		= match.Groups["additional"].Value.Trim().ToUpper();
								string			regex				= match.Groups["regex"].Value.Trim();
								List<string>	semantics			= null;
								List<string>	additional			= null;

								if(!string.IsNullOrWhiteSpace(semanticsText))
								{
									semanticsText	= Regex.Replace(semanticsText, @"\s+", "");
									semantics		= new List<string>(semanticsText.Split('|'));
									while(semantics.Contains("DEFAULT"))
										semantics.Remove("DEFAULT");
								}

								if(!string.IsNullOrWhiteSpace(additionalText))
								{
									additionalText = Regex.Replace(additionalText, @"\s+", "");
									additional	= new List<string>(additionalText.Split('|'));
								}

								AddRule(gd.OutreachType, grammarName, gd.Language, questionLabel, semantics, additional, regex);
							}
						}
						break;
					}
				}
			}
		}

		private static void AddRule(OutreachType outreachType, string grammarName, string language, string questionLabel, List<string> semantics, List<string> additional, string regex)
		{
			if(string.IsNullOrWhiteSpace(questionLabel))	questionLabel	= null;
			if(semantics  == null || semantics.Count  == 0)	semantics		= null;
			if(string.IsNullOrWhiteSpace(regex))			regex			= null;
			if(additional == null || additional.Count == 0)
			{
				if(!_rules.ContainsKey(outreachType))
				{
					_rules.Add(outreachType,		new List<GrammarRule>());
					_semantics.Add(outreachType,	new Dictionary<string, List<List<string>>>());
				}

				if(!_semantics[outreachType].ContainsKey(language))
					_semantics[outreachType].Add(language, new List<List<string>>());

				_rules[outreachType].Add(new GrammarRule(grammarName, language, questionLabel, semantics, regex));

				if(semantics != null)
				{
					if(semantics.Count > 0)
					{
						bool			found	 = false;
						foreach(List<string> list in _semantics[outreachType][language])
						{
							if(list.EqualsList(semantics))
							{
								found = true;
								break;
							}
						}

						if(!found)
							_semantics[outreachType][language].Add(semantics);
					}
				}
			}
		}

		public static GrammarDefinition Load(string name)
		{
			if(Cache.ContainsKey(name))
				return Cache[name];
			else
				return null;
		}

		public static void Save(GrammarDefinition grammar)
		{
			lock(Cache)
			{
				if(Cache.ContainsKey(grammar.Name))
				{
					using(NpgsqlConnection conn = PostgreSQLClient.Connect())
					{
						using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="UPDATE grammardefinitions SET json = :json WHERE name = :name", Connection=conn })
						{
							command.Parameters.Add(PostgreSQLClient.Parameter("name",			NpgsqlDbType.Text, grammar.Name													));
							command.Parameters.Add(PostgreSQLClient.Parameter("json",			NpgsqlDbType.Json, BasicSerializer.SerializeToJson<GrammarDefinition>(grammar)	));
							command.ExecuteNonQuery();
						}
					}
					Cache[grammar.Name] = grammar;
				}
				else
				{
					using(NpgsqlConnection conn = PostgreSQLClient.Connect())
					{
						using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="INSERT INTO grammardefinitions(name, json) VALUES(:name, :json)", Connection=conn })
						{
							command.Parameters.Add(PostgreSQLClient.Parameter("name",			NpgsqlDbType.Text, grammar.Name													));
							command.Parameters.Add(PostgreSQLClient.Parameter("json",			NpgsqlDbType.Json, BasicSerializer.SerializeToJson<GrammarDefinition>(grammar)	));
							command.ExecuteNonQuery();
						}
					}

					Cache.Add(grammar.Name, grammar);
				}

				Build();
			}
		}

		public static void Delete(GrammarDefinition grammar)
		{
			lock(Cache)
			{
				if(Cache.ContainsKey(grammar.Name))
				{
					using(NpgsqlConnection conn = PostgreSQLClient.Connect())
					{
						using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="DELETE FROM grammardefinitions WHERE name = :name", Connection=conn })
						{
							command.Parameters.Add(PostgreSQLClient.Parameter("name",			NpgsqlDbType.Text, grammar.Name			));
							command.ExecuteNonQuery();
						}
						conn.Close();
					}

					Cache.Remove(grammar.Name);

					Build();
				}
			}
		}
		#endregion
	}
}