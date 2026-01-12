import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import PostCard from './src/components/PostCard';
import { fetchPosts } from './src/services/api';

export default function App() {
  const [posts, setPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load saved search text
  useEffect(() => {
    loadSavedSearch();
    loadPosts();
  }, []);

  const loadSavedSearch = async () => {
    const savedSearch = await AsyncStorage.getItem('SEARCH_TEXT');
    if (savedSearch) {
      setSearch(savedSearch);
    }
  };

  const loadPosts = async () => {
    try {
      const data = await fetchPosts();
      setPosts(data);
      setFilteredPosts(data);
    } catch (err) {
      setError('Unable to fetch posts. Check your network connection.');
    } finally {
      setLoading(false);
    }
  };

  // Search filter logic
  const handleSearch = async (text) => {
    setSearch(text);
    await AsyncStorage.setItem('SEARCH_TEXT', text);

    const filtered = posts.filter((item) =>
      item.title.toLowerCase().includes(text.toLowerCase())
    );
    setFilteredPosts(filtered);
  };

  if (loading) {
    return <ActivityIndicator size="large" style={{ marginTop: 50 }} />;
  }

  if (error) {
    return <Text style={styles.error}>{error}</Text>;
  }

  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Search by title..."
        value={search}
        onChangeText={handleSearch}
        style={styles.input}
      />

      {filteredPosts.length === 0 ? (
        <Text style={styles.noResult}>No posts found.</Text>
      ) : (
        <FlatList
          data={filteredPosts}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <PostCard title={item.title} body={item.body} />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    marginTop: 40,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  error: {
    marginTop: 50,
    textAlign: 'center',
    color: 'red',
  },
  noResult: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
});
