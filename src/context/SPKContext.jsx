import { createContext, useContext, useState, useMemo, useEffect } from 'react';
import { dataset as defaultDataset, kriteria as defaultKriteria } from '../data/dataset';
import { matriksPerbandingan as defaultMatriksAHP, hitungAHP } from '../utils/ahp';
import { hitungTOPSIS } from '../utils/topsis';
import { hitungValidasi } from '../utils/validasi';

const SPKContext = createContext(null);

export function SPKProvider({ children }) {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem('spk-dataset');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage parse error
    }
    return defaultDataset;
  });

  useEffect(() => {
    localStorage.setItem('spk-dataset', JSON.stringify(data));
  }, [data]);

  const [kriteriaList, setKriteriaList] = useState(defaultKriteria);
  const [targetPenerima, setTargetPenerima] = useState(() => {
    const saved = Number(localStorage.getItem('spk-target-penerima'));
    return Number.isInteger(saved) && saved > 0 ? saved : 5;
  });
  const [matriksAHP, setMatriksAHP] = useState(() =>
    defaultMatriksAHP.map(row => [...row])
  );

  // Hitung ulang AHP, TOPSIS, dan Validasi secara real-time saat state berubah
  const hasilAHP = useMemo(() => hitungAHP(matriksAHP), [matriksAHP]);

  const hasilTOPSIS = useMemo(
    () => hitungTOPSIS(data, kriteriaList, hasilAHP.bobot),
    [data, kriteriaList, hasilAHP.bobot]
  );

  const hasilValidasi = useMemo(
    () => hitungValidasi(hasilTOPSIS, data),
    [hasilTOPSIS, data]
  );

  useEffect(() => {
    localStorage.setItem('spk-target-penerima', String(targetPenerima));
  }, [targetPenerima]);

  // Ubah nilai matriks perbandingan berpasangan (otomatis hitung kebalikannya 1/val)
  const updateMatriksAHP = (i, j, val) => {
    setMatriksAHP(prev => {
      const next = prev.map(row => [...row]);
      next[i][j] = val;
      next[j][i] = 1 / val;
      return next;
    });
  };

  // Ubah jenis kriteria (benefit <-> cost)
  const toggleJenisKriteria = (kode) => {
    setKriteriaList(prev =>
      prev.map(k =>
        k.kode === kode
          ? { ...k, jenis: k.jenis === 'benefit' ? 'cost' : 'benefit' }
          : k
      )
    );
  };

  // CRUD Data Mahasiswa
  const tambahMahasiswa = (mhs) => {
    const nextId = data.length > 0 ? Math.max(...data.map(d => d.id)) + 1 : 1;
    setData(prev => {
      const currentNextId = prev.length > 0 ? Math.max(...prev.map(d => d.id)) + 1 : 1;
      return [...prev, { ...mhs, id: currentNextId }];
    });
    return nextId;
  };

  const hapusMahasiswa = (id) => {
    setData(prev => prev.filter(d => d.id !== id));
  };

  const hapusBanyakMahasiswa = (ids) => {
    const removeIds = new Set(ids);
    setData(prev => prev.length - removeIds.size < 2
      ? prev
      : prev.filter(d => !removeIds.has(d.id)));
  };

  const updateMahasiswa = (id, changes) => {
    setData(prev => prev.map(row => row.id === id ? { ...row, ...changes, id } : row));
  };

  const replaceDataset = (newData) => {
    setData(newData);
  };

  // Reset semua ke nilai default artikel & dataset Kaggle
  const resetAHP = () => {
    setMatriksAHP(defaultMatriksAHP.map(row => [...row]));
    setKriteriaList(defaultKriteria);
  };

  const resetData = () => {
    setData(defaultDataset);
    localStorage.removeItem('spk-dataset');
  };

  const resetSemua = () => {
    resetAHP();
    resetData();
  };

  return (
    <SPKContext.Provider
      value={{
        data,
        kriteriaList,
        matriksAHP,
        hasilAHP,
        hasilTOPSIS,
        hasilValidasi,
        targetPenerima,
        setTargetPenerima,
        updateMatriksAHP,
        toggleJenisKriteria,
        tambahMahasiswa,
        hapusMahasiswa,
        hapusBanyakMahasiswa,
        updateMahasiswa,
        replaceDataset,
        resetAHP,
        resetData,
        resetSemua,
      }}
    >
      {children}
    </SPKContext.Provider>
  );
}

export function useSPK() {
  const ctx = useContext(SPKContext);
  if (!ctx) throw new Error('useSPK must be used inside SPKProvider');
  return ctx;
}
